import { bonusCharacter, type Quest } from "@/data/quests";
import { motion, AnimatePresence } from "framer-motion";

interface CrewGalleryProps {
  completed: Set<string>;
  quests: Quest[];
}

const glowColors: Record<string, string> = {
  "--jinbe": "hsl(199 89% 48% / 0.4)",
  "--robin": "hsl(274 72% 33% / 0.4)",
  "--sanji": "hsl(48 96% 53% / 0.4)",
  "--nami": "hsl(25 95% 53% / 0.4)",
  "--luffy": "hsl(0 86% 59% / 0.4)",
  "--zoro": "hsl(138 56% 28% / 0.4)",
  "--chopper": "hsl(330 81% 60% / 0.4)",
  "--franky": "hsl(187 94% 43% / 0.4)",
  "--brook": "hsl(0 0% 15% / 0.4)",
  "--usopp": "hsl(35 80% 50% / 0.4)",
};

export default function CrewGallery({ completed, quests }: CrewGalleryProps) {
  const allDone = quests.every((q) => completed.has(q.id));

  return (
    <div className="flex flex-wrap justify-center gap-3">
      {quests.map((q) => {
        const done = completed.has(q.id);
        return (
          <motion.div
            key={q.id}
            className="relative h-12 w-12 rounded-full"
            animate={{
              opacity: done ? 1 : 0.3,
              filter: done ? "grayscale(0)" : "grayscale(1)",
            }}
            whileHover={done ? { scale: 1.2, rotate: [0, -8, 8, 0] } : {}}
            transition={{ type: "spring", damping: 12 }}
            style={
              done
                ? { boxShadow: `0 0 12px 3px ${glowColors[q.colorVar]}` }
                : {}
            }
            title={q.character}
          >
            <img
              src={q.image}
              alt={`Tripulante ${q.character}`}
              className="h-12 w-12 rounded-full object-cover"
            />
          </motion.div>
        );
      })}
      <AnimatePresence>
        {allDone && (
          <motion.div
            className="h-12 w-12 rounded-full overflow-hidden"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0 }}
            transition={{ type: "spring", damping: 10 }}
            style={{ boxShadow: `0 0 12px 3px ${glowColors["--usopp"]}` }}
            title="Usopp - Bônus!"
          >
            <img
              src={bonusCharacter.image}
              alt="Tripulante Usopp bônus"
              className="h-12 w-12 rounded-full object-cover"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
