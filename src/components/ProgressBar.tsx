import { type Quest } from "@/data/quests";
import { Shell } from "lucide-react";
import { motion } from "framer-motion";

interface ProgressBarProps {
  completed: Set<string>;
  quests: Quest[];
  customTotal?: number;
  customDone?: number;
}

export default function ProgressBar({ completed, quests, customTotal = 0, customDone = 0 }: ProgressBarProps) {
  const questsDone = quests.filter((q) => completed.has(q.id)).length;
  const total = quests.length + customTotal;
  const done = questsDone + customDone;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Shell className="h-5 w-5 text-primary" />
          <span className="font-display text-lg tracking-wide text-foreground">
            Progresso da Tripulação
          </span>
        </div>
        <span className="text-sm font-body font-semibold text-muted-foreground">
          {done}/{total}
        </span>
      </div>
      <div className="h-4 w-full rounded-full bg-muted overflow-hidden relative">
        {/* Water wave effect */}
        <motion.div
          className="h-full rounded-full relative overflow-hidden"
          style={{
            background: "linear-gradient(90deg, hsl(199 89% 55%), hsl(217 91% 60%), hsl(199 89% 48%))",
            backgroundSize: "200% 100%",
          }}
          initial={{ width: "0%" }}
          animate={{
            width: `${pct}%`,
            backgroundPosition: ["0% 0%", "100% 0%", "0% 0%"],
          }}
          transition={{
            width: { duration: 0.8, ease: "easeOut" },
            backgroundPosition: { duration: 3, repeat: Infinity, ease: "linear" },
          }}
        />
      </div>
    </div>
  );
}
