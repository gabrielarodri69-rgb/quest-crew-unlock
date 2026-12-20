import { useCallback, useEffect, useMemo, useState } from "react";
import { addDays, eachDayOfInterval, endOfMonth, format, startOfDay, startOfMonth, subYears } from "date-fns";
import { supabase } from "@/integrations/supabase/client";

/**
 * "Diário da travessia": mede, dia a dia, se a pessoa cumpriu o combinado.
 * - Dia com tarefas: sucesso = tarefas concluídas / tarefas do dia.
 * - Dia sem tarefas: conta como cumprido se ao menos uma quest foi feita.
 * Dias de hoje em diante ainda estão em aberto; antes do cadastro, não contam.
 */
export interface DayStat {
  date: string;
  tasks: number;
  tasksDone: number;
  quests: number;
  /** 0 a 100; null quando o dia ainda não terminou ou é anterior ao cadastro */
  success: number | null;
  failed: boolean;
}

export interface MonthStat {
  year: number;
  month: number; // 1 a 12
  elapsed: number;
  failed: number;
  cursedWeeks: number;
  success: number | null;
  level: CurseLevel;
}

export type CurseLevel = 0 | 1 | 2 | 3;

export const CURSE_NAMES = ["Mar calmo", "Névoa", "Maré negra", "Maldição"] as const;

const key = (d: Date) => format(d, "yyyy-MM-dd");

async function fetchAll<T>(build: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>) {
  const rows: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await build(from, from + 999);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) return rows;
  }
}

function levelFor(elapsed: number, failed: number, cursedWeeks: number): CurseLevel {
  if (elapsed === 0) return 0;
  const ratio = failed / elapsed;
  let level: number = ratio < 0.15 ? 0 : ratio < 0.35 ? 1 : ratio < 0.6 ? 2 : 3;
  if (cursedWeeks > 0) level += 1;
  return Math.min(3, level) as CurseLevel;
}

export function useVoyage() {
  const [tasks, setTasks] = useState<{ scheduled_date: string; is_completed: boolean }[]>([]);
  const [quests, setQuests] = useState<{ completed_date: string }[]>([]);
  const [start, setStart] = useState<Date | null>(null);
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const since = key(startOfMonth(subYears(new Date(), 1)));
    try {
      const [t, q] = await Promise.all([
        fetchAll<{ scheduled_date: string; is_completed: boolean }>((a, b) =>
          supabase.from("tasks").select("scheduled_date, is_completed").eq("user_id", user.id).gte("scheduled_date", since).order("scheduled_date").range(a, b)),
        fetchAll<{ completed_date: string }>((a, b) =>
          supabase.from("quest_progress").select("completed_date").eq("user_id", user.id).gte("completed_date", since).order("completed_date").range(a, b)),
      ]);
      setTasks(t);
      setQuests(q);
    } catch (e) {
      console.error("Erro ao carregar a travessia:", e);
    }
    setStart(startOfDay(new Date(user.created_at)));
    setLoaded(true);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const byDay = useMemo(() => {
    const map = new Map<string, { tasks: number; tasksDone: number; quests: number }>();
    const get = (d: string) => map.get(d) ?? map.set(d, { tasks: 0, tasksDone: 0, quests: 0 }).get(d)!;
    for (const t of tasks) {
      const s = get(t.scheduled_date);
      s.tasks++;
      if (t.is_completed) s.tasksDone++;
    }
    for (const q of quests) get(q.completed_date).quests++;
    return map;
  }, [tasks, quests]);

  const today = startOfDay(new Date());

  const day = useCallback((d: Date): DayStat => {
    const k = key(d);
    const s = byDay.get(k) ?? { tasks: 0, tasksDone: 0, quests: 0 };
    const counts = !!start && d >= start && d < today;
    const success = !counts ? null : s.tasks > 0 ? Math.round((s.tasksDone / s.tasks) * 100) : s.quests > 0 ? 100 : 0;
    return { date: k, ...s, success, failed: success !== null && success < 100 };
  }, [byDay, start, today]);

  /**
   * Trechos de 7 dias ou mais seguidos sem concluir nada (nem tarefa, nem quest).
   * São esses dias que o tentáculo risca no calendário.
   */
  const streaks = useMemo(() => {
    const out: { from: string; to: string }[] = [];
    if (!start) return out;
    let run: string[] = [];
    const close = () => {
      if (run.length >= 7) out.push({ from: run[0], to: run[run.length - 1] });
      run = [];
    };
    for (let d = start; d < today; d = addDays(d, 1)) {
      const k = key(d);
      const s = byDay.get(k);
      if (!s || (s.tasksDone === 0 && s.quests === 0)) run.push(k);
      else close();
    }
    close();
    return out;
  }, [byDay, start, today]);

  const isDead = useCallback((d: Date) => {
    const k = key(d);
    return streaks.some((s) => k >= s.from && k <= s.to);
  }, [streaks]);

  const month = useCallback((year: number, m: number): MonthStat => {
    const first = new Date(year, m - 1, 1);
    const days = eachDayOfInterval({ start: first, end: endOfMonth(first) }).map(day).filter((d) => d.success !== null);
    const a = key(first), b = key(endOfMonth(first));
    const cursedWeeks = streaks.filter((s) => s.to >= a && s.from <= b).length;
    const failed = days.filter((d) => d.failed).length;
    const success = days.length ? Math.round(days.reduce((a, d) => a + (d.success ?? 0), 0) / days.length) : null;
    return { year, month: m, elapsed: days.length, failed, cursedWeeks, success, level: levelFor(days.length, failed, cursedWeeks) };
  }, [day, streaks]);

  const now = new Date();
  const thisMonth = month(now.getFullYear(), now.getMonth() + 1);
  const yearMonths = Array.from({ length: 12 }, (_, i) => month(now.getFullYear(), i + 1));
  const cursedMonths = yearMonths.filter((m) => m.month < now.getMonth() + 1 && m.level >= 2).length;
  // O ano também pesa: três meses perdidos já escurecem o mar de vez
  const level = Math.min(3, Math.max(thisMonth.level, cursedMonths >= 6 ? 3 : cursedMonths >= 3 ? 2 : 0)) as CurseLevel;

  return { loaded, day, isDead, month, thisMonth, yearMonths, cursedMonths, level, refresh };
}
