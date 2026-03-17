import { Check, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { CustomQuest } from "./AddQuestDialog";

interface CustomQuestCardProps {
  quest: CustomQuest;
  isCompleted: boolean;
  onToggle: (e: React.MouseEvent) => void;
  onDelete: () => void;
}

export default function CustomQuestCard({
  quest,
  isCompleted,
  onToggle,
  onDelete,
}: CustomQuestCardProps) {
  return (
    <motion.div
      className={`group relative flex items-center gap-4 rounded-xl border-2 p-4 md:p-5 cursor-pointer bg-card ${
        isCompleted ? "border-primary/40 shadow-md" : "border-border/60 hover:border-muted-foreground/30"
      }`}
      onClick={onToggle}
      layout
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", damping: 20, stiffness: 300 }}
    >
      {/* Color indicator */}
      <div
        className="absolute left-0 top-0 h-full w-1 rounded-l-xl"
        style={{ background: quest.color }}
      />

      {/* Checkbox */}
      <motion.button
        className={`relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ml-2 ${
          isCompleted ? "border-transparent" : "border-muted-foreground/40"
        }`}
        style={isCompleted ? { background: quest.color } : {}}
        aria-label={`Marcar ${quest.title}`}
        animate={isCompleted ? { scale: [1, 1.3, 1] } : {}}
      >
        {isCompleted && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", damping: 10 }}
          >
            <Check className="h-4 w-4 text-primary-foreground" />
          </motion.div>
        )}
      </motion.button>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <h3
          className={`font-display text-lg tracking-wide ${
            isCompleted ? "text-muted-foreground line-through" : "text-foreground"
          }`}
        >
          {quest.title}
        </h3>
        <p className="text-xs text-muted-foreground font-body">Tarefa personalizada</p>
      </div>

      {/* Delete */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="opacity-0 group-hover:opacity-100 transition-opacity p-1"
      >
        <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
      </button>
    </motion.div>
  );
}
