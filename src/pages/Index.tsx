import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Anchor, Check, Loader2, Plus, Trash2, X } from "lucide-react";
import { useQuests, type UserQuest } from "@/hooks/useQuests";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import { CREW, lineFor } from "@/data/crew";
import { useCrewMood } from "@/lib/crewMood";
import GrinningSkeletons from "@/components/GrinningSkeletons";
import SoulChests from "@/components/SoulChests";
import CrewPortrait from "@/components/CrewPortrait";
import AppShell from "@/components/AppShell";
import CompletionTags from "@/components/CompletionTags";
import { useVoyage } from "@/hooks/useVoyage";

const BG = "#0b0f17";
const CARD = "#171e2b";
const LINE = "#2a3344";
const MUTED = "#a7afbd";
const GOLD = "#ecc95a";

function QuestRow({ quest, onToggle, onDelete, flip }: { quest: UserQuest; onToggle: (e: React.MouseEvent) => void; onDelete?: () => void; flip?: boolean }) {
  const member = quest.crew ? CREW[quest.crew] : null;
  const feel = useCrewMood(quest.crew);
  const say = member && quest.crew ? lineFor(quest.crew, feel) : "";
  const color = member?.color ?? quest.color ?? GOLD;
  return (
    <li
      className="relative flex items-center gap-3 rounded-2xl p-3 transition-colors"
      style={{ background: quest.done ? "#141b27" : CARD }}
    >
      <GrinningSkeletons small flip={flip} />
      {quest.crew ? (
        <div className="shrink-0 overflow-hidden rounded-full border-2" style={{ borderColor: color }}>
          <CrewPortrait id={quest.crew} mood={quest.done ? "done" : "idle"} size={56} />
        </div>
      ) : (
        <div className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-full border-2" style={{ borderColor: color, background: "#101622" }}>
          <Anchor className="h-6 w-6" style={{ color }} aria-hidden />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-extrabold uppercase" style={{ color }}>
          {[quest.time, member?.name ?? "Sua quest"].filter(Boolean).join(" · ")}
        </p>
        <p className={`text-[17px] font-bold leading-tight ${quest.done ? "line-through opacity-80" : ""}`}>{quest.title}</p>
        <p className={`text-sm leading-snug ${member && (quest.done || feel !== "calm") ? "italic" : ""}`} style={{ color: MUTED }}>
          {member && (quest.done || feel !== "calm") ? `“${say}”` : member ? `${member.name}, ${member.role.toLowerCase()}` : quest.description || "Criada por você"}
        </p>
      </div>
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Excluir ${quest.title}`}
          className="flex h-11 w-9 shrink-0 items-center justify-center rounded-lg hover:bg-white/5"
        >
          <Trash2 className="h-4 w-4 text-red-300" aria-hidden />
        </button>
      )}
      <button
        type="button"
        onClick={onToggle}
        aria-label={`Concluir ${quest.title}`}
        aria-pressed={quest.done}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 transition-colors"
        style={{ borderColor: color, background: quest.done ? color : "transparent" }}
      >
        {quest.done && <Check className="h-6 w-6" strokeWidth={3.4} style={{ color: BG }} aria-hidden />}
      </button>
    </li>
  );
}

export default function Index() {
  const navigate = useNavigate();
  const { quests, loading, userId, addQuest, removeQuest, toggleQuest } = useQuests();
  const { playComplete, playUncheck, playVictory } = useSoundEffects();
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [tag, setTag] = useState({ show: false, x: 0, y: 0 });
  const voyage = useVoyage();

  useEffect(() => {
    if (!loading && !userId) navigate("/register");
  }, [loading, userId, navigate]);

  const crewQuests = quests.filter((q) => q.isDefault);
  const ownQuests = quests.filter((q) => !q.isDefault);
  const doneCount = quests.filter((q) => q.done).length;
  const allDone = quests.length > 0 && doneCount === quests.length;

  // Som de vitória só quando a pessoa termina agora, não ao abrir a página já completa
  const prevAllDone = useRef<boolean | null>(null);
  useEffect(() => {
    if (loading) return;
    if (allDone && prevAllDone.current === false) playVictory();
    prevAllDone.current = allDone;
  }, [allDone, loading, playVictory]);

  const handleToggle = (q: UserQuest, e: React.MouseEvent) => {
    if (q.done) playUncheck();
    else {
      playComplete();
      const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
      setTag({ show: false, x: 0, y: 0 });
      setTimeout(() => setTag({ show: true, x: r.left + r.width / 2, y: r.top }), 10);
    }
    Promise.resolve(toggleQuest(q.id)).then(() => voyage.refresh());
  };

  const submitNew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    if (await addQuest(newTitle)) {
      setNewTitle("");
      setAdding(false);
    }
  };

  if (loading || !userId) {
    return (
      <div className="flex min-h-screen items-center justify-center" style={{ background: BG }}>
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: GOLD }} aria-label="Carregando" />
      </div>
    );
  }

  const today = format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR });

  return (
    <AppShell curse={voyage.level} crew={voyage.crew}>
      <CompletionTags show={tag.show} x={tag.x} y={tag.y} />
      <div>
        <header className="flex items-center gap-3 pb-2">
          <div>
            <p className="text-sm font-extrabold uppercase" style={{ color: "#8b93a3" }}>{today}</p>
            <h1 className="text-4xl leading-none tracking-wide" style={{ fontFamily: "'Pirata One', serif" }}>Quests de hoje</h1>
          </div>
        </header>

        <SoulChests />

        <section className="relative mt-3 rounded-[18px] border p-4" style={{ background: CARD, borderColor: LINE }} aria-live="polite">
          <GrinningSkeletons />
          <div className="flex items-baseline justify-between">
            <p className="font-extrabold">{allDone ? "O mar foi lembrado do seu lugar." : "Rota do dia"}</p>
            <p className="font-extrabold" style={{ color: GOLD }}>{doneCount} de {quests.length}</p>
          </div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full" style={{ background: LINE }}>
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${quests.length ? (doneCount / quests.length) * 100 : 0}%`, background: GOLD }} />
          </div>
          <p className="mt-3 italic" style={{ color: MUTED }}>
            {allDone ? "Toda a tripulação cumpriu. Até amanhã, capitã." : "Eles não navegam por diversão. Cada quest cumprida é uma onda a menos."}
          </p>
        </section>

        {allDone && (
          <div className="mt-4 flex justify-center">
            <CrewPortrait id="san" mood="week" crop="bust" size={260} className="overflow-hidden rounded-3xl" label="San comemora o dia completo" />
          </div>
        )}

        <div className="flex items-baseline justify-between pb-3 pt-8">
          <h2 className="text-[19px] font-extrabold">Tripulação de serviço</h2>
        </div>
        <ul className="grid gap-2 md:grid-cols-2">
          {crewQuests.map((q) => (
            <QuestRow key={q.id} quest={q} flip={crewQuests.indexOf(q) % 2 === 1} onToggle={(e) => handleToggle(q, e)} />
          ))}
        </ul>

        <div className="flex items-center justify-between pb-3 pt-8">
          <h2 className="text-[19px] font-extrabold">Suas quests</h2>
          {!adding && (
            <button type="button" onClick={() => setAdding(true)} className="flex h-11 items-center gap-1 rounded-xl px-4 font-extrabold" style={{ background: GOLD, color: BG }}>
              <Plus className="h-4 w-4" aria-hidden /> Nova
            </button>
          )}
        </div>
        {adding && (
          <form onSubmit={submitNew} className="mb-2 flex gap-2 rounded-2xl p-3" style={{ background: CARD }}>
            <label htmlFor="nova-quest" className="sr-only">Nome da quest</label>
            <input
              id="nova-quest"
              autoFocus
              maxLength={120}
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Ex.: Ler 10 páginas"
              className="h-11 min-w-0 flex-1 rounded-xl border bg-transparent px-3 outline-none focus:border-[#ecc95a]"
              style={{ borderColor: LINE }}
            />
            <button type="submit" disabled={!newTitle.trim()} className="h-11 rounded-xl px-4 font-extrabold disabled:opacity-40" style={{ background: GOLD, color: BG }}>Salvar</button>
            <button type="button" onClick={() => setAdding(false)} aria-label="Cancelar" className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ background: "#101622" }}>
              <X className="h-5 w-5" aria-hidden />
            </button>
          </form>
        )}
        {ownQuests.length > 0 ? (
          <ul className="grid gap-2 md:grid-cols-2">
            {ownQuests.map((q) => (
              <QuestRow key={q.id} quest={q} onToggle={(e) => handleToggle(q, e)} onDelete={() => removeQuest(q.id)} />
            ))}
          </ul>
        ) : (
          !adding && <p style={{ color: MUTED }}>Nenhuma ainda. Crie uma para levar a tripulação junto.</p>
        )}
      </div>
    </AppShell>
  );
}
