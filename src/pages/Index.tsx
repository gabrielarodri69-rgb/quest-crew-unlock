import { useRef, useEffect } from "react";
import { quests } from "@/data/quests";
import { useQuestProgress } from "@/hooks/useQuestProgress";
import QuestCard from "@/components/QuestCard";
import CrewGallery from "@/components/CrewGallery";
import ProgressBar from "@/components/ProgressBar";
import ParticleEffects, { useParticleEmitter } from "@/components/ParticleEffects";
import { Anchor } from "lucide-react";

export default function Index() {
  const { completed, toggleQuest } = useQuestProgress();
  const { particles, emitSplash, emitBubbles } = useParticleEmitter();
  const allDone = quests.every((q) => completed.has(q.id));
  const prevAllDone = useRef(false);

  useEffect(() => {
    if (allDone && !prevAllDone.current) {
      emitBubbles();
    }
    prevAllDone.current = allDone;
  }, [allDone, emitBubbles]);

  const handleToggle = (questId: string, e: React.MouseEvent) => {
    const wasCompleted = completed.has(questId);
    toggleQuest(questId);
    if (!wasCompleted) {
      emitSplash(e.clientX, e.clientY);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <ParticleEffects particles={particles} />

      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-card/80 backdrop-blur-md">
        <div className="mx-auto max-w-2xl px-4 py-4 md:py-5">
          <div className="flex items-center gap-3 mb-4">
            <Anchor className="h-6 w-6 text-primary" />
            <h1 className="font-display text-2xl md:text-3xl tracking-wider text-foreground">
              Grand Line Daily Quest
            </h1>
          </div>
          <ProgressBar completed={completed} />
        </div>
      </header>

      {/* Crew Gallery */}
      <section className="mx-auto max-w-2xl px-4 pt-6">
        <CrewGallery completed={completed} />
      </section>

      {/* All Done Banner */}
      {allDone && (
        <div className="mx-auto max-w-2xl px-4 pt-6">
          <div className="rounded-xl border-2 border-crew-usopp bg-card p-4 text-center animate-celebration">
            <p className="font-display text-2xl tracking-wide text-foreground">
              🎉 Quest Completa! Usopp celebra! 🎉
            </p>
          </div>
        </div>
      )}

      {/* Task Feed */}
      <main className="mx-auto max-w-2xl px-4 py-6 space-y-3 pb-16">
        {quests.map((quest) => (
          <QuestCard
            key={quest.id}
            quest={quest}
            isCompleted={completed.has(quest.id)}
            onToggle={(e) => handleToggle(quest.id, e)}
          />
        ))}
      </main>
    </div>
  );
}
