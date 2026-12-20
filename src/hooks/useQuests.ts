import { useCallback, useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { quests as defaultQuests } from "@/data/quests";
import type { CrewId } from "@/data/crew";

export interface UserQuest {
  id: string;
  title: string;
  description: string;
  /** Personagem da quest padrão; vazio nas criadas pela pessoa */
  crew: CrewId | null;
  time: string | null;
  color: string;
  isDefault: boolean;
  done: boolean;
}

interface QuestRow {
  quest_key: string;
  title: string;
  description: string;
  color: string | null;
  is_hidden: boolean;
}

const DEFAULT_COLOR = "hsl(199 89% 48%)";
// Nome da chave usada pela versão antiga do app; só serve para importar quests antigas
const OLD_CUSTOM_KEY = "onepiece-custom-quests";

// "Hoje" no fuso da pessoa. toISOString() usa o horário de Londres (UTC)
// e, no Brasil, já vira o dia às 21h.
const todayKey = () => format(new Date(), "yyyy-MM-dd");

const defaultsByKey = new Map(defaultQuests.map((q) => [q.id, q]));

// Antes, as quests de /quests ficavam só no navegador. Leva-as uma vez para o banco.
async function importOldCustomQuests(userId: string) {
  try {
    const old = JSON.parse(localStorage.getItem(OLD_CUSTOM_KEY) || "[]");
    if (!Array.isArray(old) || old.length === 0) return;
    const { error } = await supabase.from("user_quests").upsert(
      old.map((q: { id: string; title: string; color?: string }) => ({
        user_id: userId,
        quest_key: q.id,
        title: String(q.title).slice(0, 120),
        color: q.color ?? null,
      })),
      { onConflict: "user_id,quest_key", ignoreDuplicates: true }
    );
    if (!error) localStorage.removeItem(OLD_CUSTOM_KEY);
  } catch (e) {
    console.error("Erro ao importar quests antigas:", e);
  }
}

/** Fonte única das quests diárias: usada no painel e na página /quests. */
export function useQuests() {
  const [userId, setUserId] = useState<string | null>(null);
  const [rows, setRows] = useState<QuestRow[]>([]);
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { if (active) setLoading(false); return; }
      await importOldCustomQuests(user.id);
      const [questRes, progressRes] = await Promise.all([
        supabase.from("user_quests").select("quest_key, title, description, color, is_hidden").eq("user_id", user.id).order("created_at"),
        supabase.from("quest_progress").select("quest_id").eq("user_id", user.id).eq("completed_date", todayKey()),
      ]);
      if (!active) return;
      if (questRes.error || progressRes.error) {
        console.error("Erro ao carregar quests:", questRes.error || progressRes.error);
        toast.error("Não foi possível carregar suas quests.");
      }
      setUserId(user.id);
      setRows(questRes.data ?? []);
      setCompleted(new Set((progressRes.data ?? []).map((r) => r.quest_id)));
      setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  const quests = useMemo<UserQuest[]>(() => {
    const byKey = new Map(rows.map((r) => [r.quest_key, r]));
    const defaults = defaultQuests
      .filter((q) => !byKey.get(q.id)?.is_hidden)
      .map((q) => ({
        id: q.id,
        title: byKey.get(q.id)?.title ?? q.title,
        description: byKey.get(q.id)?.description ?? q.description,
        crew: q.crew,
        time: q.time,
        color: DEFAULT_COLOR,
        isDefault: true,
        done: completed.has(q.id),
      }));
    const custom = rows
      .filter((r) => !defaultsByKey.has(r.quest_key))
      .map((r) => ({
        id: r.quest_key,
        title: r.title,
        description: r.description,
        crew: null,
        time: null,
        color: r.color ?? DEFAULT_COLOR,
        isDefault: false,
        done: completed.has(r.quest_key),
      }));
    return [...defaults, ...custom];
  }, [rows, completed]);

  /** Salva no banco e só então atualiza a tela. Devolve true se deu certo. */
  const saveRow = useCallback(async (row: QuestRow) => {
    if (!userId) return false;
    const { error } = await supabase
      .from("user_quests")
      .upsert({ ...row, user_id: userId }, { onConflict: "user_id,quest_key" });
    if (error) {
      console.error("Erro ao salvar quest:", error);
      toast.error("Não foi possível salvar a quest.");
      return false;
    }
    setRows((prev) =>
      prev.some((r) => r.quest_key === row.quest_key)
        ? prev.map((r) => (r.quest_key === row.quest_key ? row : r))
        : [...prev, row]
    );
    return true;
  }, [userId]);

  const addQuest = useCallback((title: string, description = "", color: string | null = null) =>
    saveRow({ quest_key: crypto.randomUUID(), title: title.trim(), description: description.trim(), color, is_hidden: false }),
  [saveRow]);

  const editQuest = useCallback((id: string, title: string, description: string) => {
    const color = rows.find((r) => r.quest_key === id)?.color ?? null;
    return saveRow({ quest_key: id, title: title.trim(), description: description.trim(), color, is_hidden: false });
  }, [rows, saveRow]);

  const removeQuest = useCallback(async (id: string) => {
    const original = defaultsByKey.get(id);
    // Quest padrão vem do código: não dá para apagar, então fica escondida
    if (original) {
      return saveRow({ quest_key: id, title: original.title, description: original.description, color: null, is_hidden: true });
    }
    if (!userId) return false;
    const { error } = await supabase.from("user_quests").delete().eq("user_id", userId).eq("quest_key", id);
    if (error) {
      console.error("Erro ao excluir quest:", error);
      toast.error("Não foi possível excluir a quest.");
      return false;
    }
    setRows((prev) => prev.filter((r) => r.quest_key !== id));
    return true;
  }, [userId, saveRow]);

  const toggleQuest = useCallback(async (id: string) => {
    const quest = quests.find((q) => q.id === id);
    if (!userId || !quest) return;
    const done = !quest.done;
    const mark = (value: boolean) => setCompleted((prev) => {
      const next = new Set(prev);
      if (value) next.add(id); else next.delete(id);
      return next;
    });

    mark(done); // responde na hora; desfaz se o banco recusar
    const { error } = done
      ? await supabase.from("quest_progress").upsert(
          { user_id: userId, quest_id: id, completed_date: todayKey() },
          { onConflict: "user_id,quest_id,completed_date", ignoreDuplicates: true }
        )
      : await supabase.from("quest_progress").delete()
          .eq("user_id", userId).eq("quest_id", id).eq("completed_date", todayKey());
    if (error) {
      console.error("Erro ao salvar progresso:", error);
      mark(!done);
      toast.error("Não foi possível salvar seu progresso.");
      return;
    }
    if (done) {
      const { data: profile } = await supabase.from("profiles").select("full_name").eq("user_id", userId).single();
      await supabase.from("activity_log").insert({
        user_id: userId,
        user_name: profile?.full_name || "Tripulante",
        action_type: "quest_completed",
        message: `Missão Cumprida, Capitão! Quest "${quest.title}" concluída.`,
        quest_id: id,
      });
    }
  }, [userId, quests]);

  return { quests, loading, userId, addQuest, editQuest, removeQuest, toggleQuest };
}
