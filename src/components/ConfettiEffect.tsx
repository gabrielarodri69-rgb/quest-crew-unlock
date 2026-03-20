import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Particle {
  id: number;
  x: number;
  color: string;
  size: number;
  rotation: number;
  delay: number;
}

const COLORS = [
  "hsl(48, 96%, 53%)", // gold
  "hsl(0, 80%, 55%)",  // red (luffy)
  "hsl(120, 60%, 45%)", // green (zoro)
  "hsl(30, 90%, 55%)",  // orange (nami)
  "hsl(199, 80%, 55%)", // cyan
  "hsl(280, 60%, 55%)", // purple (robin)
  "hsl(340, 70%, 60%)", // pink (chopper)
];

let pid = 0;

export default function ConfettiEffect({ active }: { active: boolean }) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (active) {
      const newParticles: Particle[] = Array.from({ length: 50 }, () => ({
        id: pid++,
        x: Math.random() * 100,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        size: 6 + Math.random() * 8,
        rotation: Math.random() * 360,
        delay: Math.random() * 0.5,
      }));
      setParticles(newParticles);
      const timer = setTimeout(() => setParticles([]), 3000);
      return () => clearTimeout(timer);
    }
  }, [active]);

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute"
            style={{
              left: `${p.x}%`,
              top: -10,
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              borderRadius: Math.random() > 0.5 ? "50%" : "2px",
            }}
            initial={{ y: 0, opacity: 1, rotate: 0 }}
            animate={{
              y: window.innerHeight + 20,
              opacity: [1, 1, 0],
              rotate: p.rotation + 720,
              x: (Math.random() - 0.5) * 200,
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 2 + Math.random() * 1.5,
              delay: p.delay,
              ease: "easeIn",
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
