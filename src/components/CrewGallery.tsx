import { quests, bonusCharacter } from "@/data/quests";

interface CrewGalleryProps {
  completed: Set<string>;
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

export default function CrewGallery({ completed }: CrewGalleryProps) {
  const allDone = quests.every((q) => completed.has(q.id));

  return (
    <div className="flex flex-wrap justify-center gap-3">
      {quests.map((q) => {
        const done = completed.has(q.id);
        return (
          <div
            key={q.id}
            className={`relative h-12 w-12 rounded-full transition-all duration-500 ${
              done ? "animate-glow-pulse animate-wiggle-celebrate" : "opacity-30 grayscale"
            }`}
            style={done ? { "--glow-color": glowColors[q.colorVar] } as React.CSSProperties : {}}
            title={q.character}
          >
            <img
              src={q.image}
              alt={q.character}
              className="h-12 w-12 rounded-full object-cover"
            />
          </div>
        );
      })}
      {allDone && (
        <div
          className="h-12 w-12 rounded-full animate-celebration animate-glow-pulse"
          style={{ "--glow-color": glowColors["--usopp"] } as React.CSSProperties}
          title="Usopp - Bônus!"
        >
          <img
            src={bonusCharacter.image}
            alt="Usopp"
            className="h-12 w-12 rounded-full object-cover"
          />
        </div>
      )}
    </div>
  );
}
