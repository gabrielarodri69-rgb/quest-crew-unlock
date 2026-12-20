import { useRef, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { quests as defaultQuests } from "@/data/quests";
import { useQuests } from "@/hooks/useQuests";
import QuestCard from "@/components/QuestCard";
import CustomQuestCard from "@/components/CustomQuestCard";
import CrewGallery from "@/components/CrewGallery";
import ProgressBar from "@/components/ProgressBar";
import ParticleEffects, { useParticleEmitter } from "@/components/ParticleEffects";
import OceanBackground from "@/components/OceanBackground";
import AudioControl from "@/components/AudioControl";
import AddQuestDialog from "@/components/AddQuestDialog";
import CompletionCloud from "@/components/CompletionCloud";
import { Anchor, ArrowLeft, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useSoundEffects } from "@/hooks/useSoundEffects";

export default function Index() {
  const navigate = useNavigate();
  const { quests: allQuests, loading, userId, addQuest, removeQuest, toggleQuest } = useQuests();

  // Junta o texto editado pela pessoa com as cores e imagens que vêm do código
  const quests = defaultQuests.flatMap((base) => {
    const mine = allQuests.find((q) => q.id === base.id);
    return mine ? [{ ...base, title: mine.title, description: mine.description }] : [];
  });
  const customQuests = allQuests.filter((q) => !q.isDefault);
  const completed = new Set(allQuests.filter((q) => q.done).map((q) => q.id));

  useEffect(() => {
    if (!loading && !userId) navigate("/register");
  }, [loading, userId, navigate]);

  const { particles, emitSplash, emitBubbles } = useParticleEmitter();
  const { playComplete, playUncheck, playVictory } = useSoundEffects();

  const allDone = allQuests.length > 0 && allQuests.every((q) => q.done);

  const prevAllDone = useRef<boolean | null>(null);
  const [showCloud, setShowCloud] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (allDone && prevAllDone.current === false) {
      emitBubbles();
      playVictory();
      setShowCloud(true);
    }
    prevAllDone.current = allDone;
  }, [allDone, loading, emitBubbles, playVictory]);

  const handleToggle = (questId: string, e: React.MouseEvent) => {
    const wasCompleted = completed.has(questId);
    toggleQuest(questId);
    if (!wasCompleted) {
      emitSplash(e.clientX, e.clientY);
      playComplete();
    } else {
      playUncheck();
    }
  };

  if (loading || !userId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <OceanBackground />
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <OceanBackground />
      <ParticleEffects particles={particles} />
      <AudioControl />
      <AddQuestDialog onAdd={(q) => addQuest(q.title, "", q.color)} />
      <CompletionCloud visible={showCloud} onClose={() => setShowCloud(false)} />

      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-card/70 backdrop-blur-md">
        <div className="mx-auto max-w-2xl px-4 py-4 md:py-5">
          <motion.div
            className="flex items-center gap-3 mb-4"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Link to="/dashboard" aria-label="Voltar ao painel">
              <ArrowLeft className="h-5 w-5 text-muted-foreground" />
            </Link>
            <Anchor className="h-6 w-6 text-primary" />
            <h1 className="font-display text-2xl md:text-3xl tracking-wider text-foreground">
              Grand Line Daily Quest
            </h1>
          </motion.div>
          <ProgressBar
            completed={completed}
            quests={quests}
            customTotal={customQuests.length}
            customDone={customQuests.filter((q) => completed.has(q.id)).length}
          />
        </div>
      </header>

      {/* Crew Gallery */}
      <section className="relative z-[1] mx-auto max-w-2xl px-4 pt-6">
        <CrewGallery completed={completed} quests={quests} />
      </section>

      {/* All Done Banner */}
      <AnimatePresence>
        {allDone && (
          <motion.div
            className="relative z-[1] mx-auto max-w-2xl px-4 pt-6"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", damping: 12 }}
          >
            <div className="rounded-xl border-2 border-crew-usopp bg-card/80 backdrop-blur-sm p-4 text-center">
              <p className="font-display text-2xl tracking-wide text-foreground">
                🎉 Quest Completa! Usopp celebra! 🎉
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Task Feed */}
      <main className="relative z-[1] mx-auto max-w-2xl px-4 py-6 space-y-3 pb-20">
        {quests.map((quest, i) => (
          <motion.div
            key={quest.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.4 }}
          >
            <QuestCard
              quest={quest}
              isCompleted={completed.has(quest.id)}
              onToggle={(e) => handleToggle(quest.id, e)}
            />
          </motion.div>
        ))}

        {/* Custom Quests */}
        {customQuests.length > 0 && (
          <div className="pt-3 border-t border-border/40">
            <p className="font-display text-sm tracking-wide text-muted-foreground mb-3">
              ⚔️ Missões Personalizadas
            </p>
            {customQuests.map((quest, i) => (
              <motion.div
                key={quest.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="mb-3"
              >
                <CustomQuestCard
                  quest={quest}
                  isCompleted={completed.has(quest.id)}
                  onToggle={(e) => handleToggle(quest.id, e)}
                  onDelete={() => removeQuest(quest.id)}
                />
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
