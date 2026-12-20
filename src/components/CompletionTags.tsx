import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import PirateCoin from "@/components/PirateCoin";
import { CREW, CREW_IDS, lineFor } from "@/data/crew";
import { moodOf, useCrewState } from "@/lib/crewMood";

// Uma fala da tripulação (no humor do mar) e um punhado de moedas saindo do ponto do clique

interface CompletionTagsProps {
  show: boolean;
  x: number;
  y: number;
}

interface Burst {
  id: number;
  text: string;
  coins: { dx: number; rot: number; delay: number; size: number }[];
}

export default function CompletionTags({ show, x, y }: CompletionTagsProps) {
  const [burst, setBurst] = useState<Burst | null>(null);
  const crewState = useCrewState();

  useEffect(() => {
    if (!show) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setBurst({
      id: Date.now(),
      text: (() => {
        const id = CREW_IDS[Math.floor(Math.random() * CREW_IDS.length)];
        return `${CREW[id].name}: “${lineFor(id, moodOf(crewState, id))}”`;
      })(),
      coins: calm ? [] : Array.from({ length: 6 }, () => ({
        dx: (Math.random() - 0.5) * 160,
        rot: (Math.random() - 0.5) * 720,
        delay: Math.random() * 0.15,
        size: 16 + Math.random() * 10,
      })),
    });
    const timer = setTimeout(() => setBurst(null), 1600);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a fala é sorteada só no clique
  }, [show]);

  return (
    <AnimatePresence>
      {burst && (
        <div key={burst.id} className="pointer-events-none fixed z-50" style={{ left: x, top: y }} aria-live="polite">
          {burst.coins.map((c, i) => (
            <span
              key={i}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{
                animation: `coin-drop 0.9s cubic-bezier(.3,.6,.5,1) ${c.delay}s forwards`,
                ["--dx" as string]: `${c.dx}px`,
                ["--rot" as string]: `${c.rot}deg`,
              }}
            >
              <PirateCoin size={c.size} />
            </span>
          ))}
          <motion.div
            className="absolute -translate-x-1/2 whitespace-nowrap rounded-full border border-primary/40 bg-card px-3 py-1.5 text-sm font-bold text-primary shadow-lg"
            initial={{ opacity: 0, y: 0, scale: 0.7 }}
            animate={{ opacity: [0, 1, 1, 0], y: -70, scale: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          >
            {burst.text}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
