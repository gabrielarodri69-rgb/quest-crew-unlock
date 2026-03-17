import { Quest } from "@/data/quests";
import { Check } from "lucide-react";
import { motion } from "framer-motion";

interface QuestCardProps {
  quest: Quest;
  isCompleted: boolean;
  onToggle: (e: React.MouseEvent) => void;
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
};

const borderColors: Record<string, string> = {
  "--jinbe": "border-crew-jinbe",
  "--robin": "border-crew-robin",
  "--sanji": "border-crew-sanji",
  "--nami": "border-crew-nami",
  "--luffy": "border-crew-luffy",
  "--zoro": "border-crew-zoro",
  "--chopper": "border-crew-chopper",
  "--franky": "border-crew-franky",
  "--brook": "border-crew-brook",
};

const bgColors: Record<string, string> = {
  "--jinbe": "bg-crew-jinbe",
  "--robin": "bg-crew-robin",
  "--sanji": "bg-crew-sanji",
  "--nami": "bg-crew-nami",
  "--luffy": "bg-crew-luffy",
  "--zoro": "bg-crew-zoro",
  "--chopper": "bg-crew-chopper",
  "--franky": "bg-crew-franky",
  "--brook": "bg-crew-brook",
};

const warmBgTints: Record<string, string> = {
  "--jinbe": "from-crew-jinbe/10 to-transparent",
  "--robin": "from-crew-robin/10 to-transparent",
  "--sanji": "from-crew-sanji/10 to-transparent",
  "--nami": "from-crew-nami/10 to-transparent",
  "--luffy": "from-crew-luffy/10 to-transparent",
  "--zoro": "from-crew-zoro/10 to-transparent",
  "--chopper": "from-crew-chopper/10 to-transparent",
  "--franky": "from-crew-franky/10 to-transparent",
  "--brook": "from-crew-brook/5 to-transparent",
};

export default function QuestCard({ quest, isCompleted, onToggle }: QuestCardProps) {
  return (
    <motion.div
      className={`group relative flex items-center gap-4 rounded-xl border-2 bg-gradient-to-r p-4 md:p-5 cursor-pointer ${warmBgTints[quest.colorVar]} ${
        isCompleted
          ? `${borderColors[quest.colorVar]} shadow-md`
          : "border-border/60 hover:border-muted-foreground/30"
      }`}
      onClick={onToggle}
      layout
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      animate={
        isCompleted
          ? { boxShadow: `0 4px 20px ${glowColors[quest.colorVar]}` }
          : { boxShadow: "0 1px 3px hsl(0 0% 0% / 0.1)" }
      }
      transition={{ type: "spring", damping: 20, stiffness: 300 }}
    >
      {/* Checkbox */}
      <motion.button
        className={`relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${
          isCompleted
            ? `${bgColors[quest.colorVar]} border-transparent`
            : "border-muted-foreground/40"
        }`}
        aria-label={`Marcar ${quest.title}`}
        animate={isCompleted ? { scale: [1, 1.3, 1] } : {}}
        transition={{ duration: 0.3 }}
      >
        {isCompleted && (
          <motion.div
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", damping: 10 }}
          >
            <Check className="h-4 w-4 text-primary-foreground" />
          </motion.div>
        )}
      </motion.button>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <h3
          className={`font-display text-lg md:text-xl tracking-wide transition-all duration-300 ${
            isCompleted ? "text-muted-foreground line-through" : "text-foreground"
          }`}
        >
          {quest.title}
        </h3>
        <p className="text-sm text-muted-foreground font-body">{quest.description}</p>
      </div>

      {/* Character */}
      <div className="relative flex h-14 w-14 md:h-16 md:w-16 shrink-0 items-center justify-center">
        {isCompleted ? (
          <motion.div
            className="rounded-full overflow-hidden"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", damping: 8, stiffness: 150 }}
            style={{
              boxShadow: `0 0 16px ${glowColors[quest.colorVar]}`,
            }}
          >
            <img
              src={quest.image}
              alt={quest.character}
              className="h-14 w-14 md:h-16 md:w-16 rounded-full object-cover"
            />
          </motion.div>
        ) : (
          <div className="h-14 w-14 md:h-16 md:w-16 rounded-full bg-muted flex items-center justify-center">
            <span className="text-2xl text-muted-foreground/30">?</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
