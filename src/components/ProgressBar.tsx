import { quests } from "@/data/quests";
import { Shell } from "lucide-react";

interface ProgressBarProps {
  completed: Set<string>;
}

export default function ProgressBar({ completed }: ProgressBarProps) {
  const total = quests.length;
  const done = quests.filter((q) => completed.has(q.id)).length;
  const pct = Math.round((done / total) * 100);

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
      <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full bg-primary transition-all duration-700 ease-out animate-progress-fill"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
