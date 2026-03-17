import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface Bubble {
  id: number;
  x: number;
  size: number;
  duration: number;
  delay: number;
  side: "left" | "right";
}

let bubbleId = 0;

export default function OceanBackground() {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);

  useEffect(() => {
    const createBubble = () => {
      const side = Math.random() > 0.5 ? "right" : "left";
      const newBubble: Bubble = {
        id: bubbleId++,
        x: side === "left" ? Math.random() * 80 : Math.random() * 80,
        size: 6 + Math.random() * 22,
        duration: 6 + Math.random() * 8,
        delay: 0,
        side,
      };
      setBubbles((prev) => [...prev.slice(-30), newBubble]);
    };

    // Initial batch
    for (let i = 0; i < 15; i++) {
      setTimeout(createBubble, i * 300);
    }

    const interval = setInterval(createBubble, 800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Ocean gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, hsl(200 60% 94%) 0%, hsl(199 80% 88%) 40%, hsl(200 70% 82%) 70%, hsl(202 65% 76%) 100%)",
        }}
      />

      {/* Subtle wave overlay */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background:
            "radial-gradient(ellipse at 50% 100%, hsl(199 89% 70% / 0.3) 0%, transparent 60%)",
        }}
      />

      {/* Bubbles */}
      {bubbles.map((b) => (
        <motion.div
          key={b.id}
          className="absolute rounded-full"
          style={{
            width: b.size,
            height: b.size,
            [b.side]: `${b.x}px`,
            bottom: -b.size,
            background: `radial-gradient(circle at 30% 30%, hsl(199 80% 85% / 0.8), hsl(199 89% 70% / 0.3))`,
            border: `1px solid hsl(199 89% 80% / 0.5)`,
            boxShadow: `0 0 ${b.size * 0.6}px hsl(199 89% 70% / 0.4), inset 0 0 ${b.size * 0.3}px hsl(0 0% 100% / 0.3)`,
            backdropFilter: "blur(2px)",
          }}
          initial={{ y: 0, opacity: 0 }}
          animate={{
            y: -(window.innerHeight + b.size + 40),
            opacity: [0, 0.8, 0.8, 0],
            x: [0, Math.sin(b.id) * 20, Math.sin(b.id + 1) * -15, 0],
          }}
          transition={{
            duration: b.duration,
            ease: "linear",
            delay: b.delay,
          }}
          onAnimationComplete={() =>
            setBubbles((prev) => prev.filter((p) => p.id !== b.id))
          }
        />
      ))}
    </div>
  );
}
