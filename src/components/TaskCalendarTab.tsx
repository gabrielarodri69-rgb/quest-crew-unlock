import { useState } from "react";
import { addDays, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, startOfDay, startOfMonth, startOfWeek } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { BonesX, Tentacle } from "@/components/CurseMarks";
import CrewPortrait from "@/components/CrewPortrait";
import GrinningSkeletons from "@/components/GrinningSkeletons";
import { CREW, crewFor } from "@/data/crew";
import { CURSE_NAMES, type useVoyage } from "@/hooks/useVoyage";

interface Task {
  id: string;
  title: string;
  description: string | null;
  scheduled_date: string;
  scheduled_time: string | null;
  is_completed: boolean;
  is_ai_generated: boolean;
}

interface Props {
  allTasks: Task[];
  voyage: ReturnType<typeof useVoyage>;
}

const WEEKDAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

export default function TaskCalendarTab({ allTasks, voyage }: Props) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState<Date>(() => startOfDay(new Date()));
  const today = startOfDay(new Date());

  // Semanas de segunda a domingo cobrindo o mês inteiro
  const weeks: Date[] = [];
  for (let d = startOfWeek(month, { weekStartsOn: 1 }); d <= endOfWeek(endOfMonth(month), { weekStartsOn: 1 }); d = addDays(d, 7)) weeks.push(d);

  const summary = voyage.month(month.getFullYear(), month.getMonth() + 1);
  const dayTasks = allTasks.filter((t) => t.scheduled_date === format(selected, "yyyy-MM-dd"));
  const selStat = voyage.day(selected);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section className="relative rounded-2xl border border-border bg-card p-3 sm:p-5">
        <GrinningSkeletons />
        <div className="mb-4 flex items-center justify-between gap-2">
          <button type="button" aria-label="Mês anterior" onClick={() => setMonth((m) => startOfMonth(addDays(m, -1)))} className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-accent">
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
          <h2 className="font-display text-3xl capitalize">{format(month, "MMMM yyyy", { locale: ptBR })}</h2>
          <button type="button" aria-label="Próximo mês" onClick={() => setMonth((m) => addDays(endOfMonth(m), 1))} className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-accent">
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 pb-1">
          {WEEKDAYS.map((d) => (
            <div key={d} className="text-center text-xs font-extrabold uppercase text-muted-foreground">{d}</div>
          ))}
        </div>

        <div className="flex flex-col gap-1">
          {weeks.map((monday) => {
            const dead = Array.from({ length: 7 }, (_, i) => voyage.isDead(addDays(monday, i)));
            const first = dead.indexOf(true);
            const last = dead.lastIndexOf(true);
            return (
              <div key={monday.toISOString()} className="relative grid grid-cols-7 gap-1">
                {Array.from({ length: 7 }, (_, i) => {
                  const day = addDays(monday, i);
                  const inMonth = isSameMonth(day, month);
                  const stat = voyage.day(day);
                  const isToday = isSameDay(day, today);
                  const isSel = isSameDay(day, selected);
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSelected(day)}
                      aria-pressed={isSel}
                      aria-label={`${format(day, "d 'de' MMMM", { locale: ptBR })}${stat.success !== null ? `, ${stat.success}% cumprido` : ""}${stat.failed ? ", dia perdido" : ""}`}
                      className={`relative flex aspect-square min-h-[44px] flex-col items-center justify-center rounded-xl text-sm font-bold transition-colors sm:text-base
                        ${inMonth ? "" : "opacity-35"}
                        ${isSel ? "bg-primary text-primary-foreground" : stat.failed ? "bg-[#1a1220] hover:bg-[#241a2c]" : "bg-background/60 hover:bg-accent"}
                        ${isToday && !isSel ? "ring-2 ring-primary" : ""}`}
                    >
                      <span className="relative z-[1] [text-shadow:0_0_3px_#0b0f17,0_0_6px_#0b0f17]">{format(day, "d")}</span>
                      {stat.success !== null && (
                        <span className={`relative z-[1] text-[10px] font-extrabold [text-shadow:0_0_3px_#0b0f17,0_0_6px_#0b0f17] sm:text-xs ${isSel ? "" : stat.failed ? "text-[#e9dfc6]" : "text-primary"}`}>{stat.success}%</span>
                      )}
                      {stat.failed && (
                        <BonesX className="pointer-events-none absolute inset-0 m-auto h-[82%] w-[82%] opacity-45" />
                      )}
                    </button>
                  );
                })}
                {first >= 0 && (
                  <div
                    className="tentacle-row pointer-events-none absolute z-[2] h-[135%]"
                    style={{
                      // centralizado sem transform: a animação de balanço usa o transform
                      top: "-17.5%",
                      // encosta na borda do card quando a sequência começa na segunda ou termina no domingo
                      left: first === 0 ? "-22px" : `calc(${(first / 7) * 100}% - 8px)`,
                      right: last === 6 ? "-22px" : `calc(${((6 - last) / 7) * 100}% - 8px)`,
                    }}
                  >
                    <Tentacle className="h-full w-full" length={(last - first + 1) * 100 + 40} thick={78} amp={13} waves={(last - first + 1) * 0.2 + 0.35} tip={14} />
                    <span className="sr-only">Dias tomados pelo mar: uma semana ou mais sem concluir nada.</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-2"><BonesX size={22} /> Dia abaixo de 100%</span>
          <span className="flex items-center gap-2"><Tentacle className="h-6 w-14" thick={26} amp={6} waves={1.2} length={150} decor={false} /> 7 dias seguidos sem concluir nada</span>
        </div>
      </section>

      <div className="flex flex-col gap-4">
        <section className="rounded-2xl border border-border bg-card p-4" aria-live="polite">
          <p className="text-sm font-extrabold uppercase text-muted-foreground">Balanço do mês</p>
          <p className="font-display text-3xl" style={{ color: ["#ecc95a", "#b9a6d6", "#9b7fc4", "#ff6b6b"][summary.level] }}>{CURSE_NAMES[summary.level]}</p>
          <p className="mt-1 text-muted-foreground">
            {summary.elapsed === 0
              ? "A travessia deste mês ainda não começou."
              : `${summary.failed} de ${summary.elapsed} dias perdidos${summary.cursedWeeks ? ` · ${summary.cursedWeeks} ${summary.cursedWeeks > 1 ? "semanas tomadas" : "semana tomada"} pelo mar` : ""}. Média de ${summary.success ?? 0}%.`}
          </p>
        </section>

        <section>
          <h3 className="mb-2 text-lg font-extrabold capitalize">
            {format(selected, "EEEE, d 'de' MMMM", { locale: ptBR })}
            {selStat.success !== null && <span className="ml-2 text-primary">{selStat.success}%</span>}
          </h3>
          {dayTasks.length === 0 ? (
            <p className="rounded-2xl border border-border bg-card p-4 italic text-muted-foreground">
              {selStat.quests > 0 ? `Sem tarefas na rota. ${selStat.quests} quests cumpridas.` : "Nada na rota deste dia."}
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {dayTasks.map((t) => {
                const c = crewFor(t.id);
                const late = !t.is_completed && startOfDay(new Date(t.scheduled_date + "T00:00:00")) < today;
                return (
                  <li key={t.id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
                    <div className="shrink-0 overflow-hidden rounded-full border-2" style={{ borderColor: CREW[c].color }}>
                      <CrewPortrait id={c} mood={t.is_completed ? "done" : "idle"} size={40} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`font-bold ${t.is_completed ? "text-muted-foreground line-through" : ""}`}>{t.title}</p>
                      <p className="text-sm text-muted-foreground">{t.scheduled_time?.slice(0, 5)} · {CREW[c].name}</p>
                    </div>
                    {late && <BonesX size={30} label="Não concluída" />}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
