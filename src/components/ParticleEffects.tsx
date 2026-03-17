import { useEffect, useState, useCallback } from "react";

interface Particle {
  id: number;
  x: number;
  y: number;
  type: "splash" | "starfish" | "bubble";
  size: number;
  delay: number;
}

let particleId = 0;

export function useParticleEmitter() {
  const [particles, setParticles] = useState<Particle[]>([]);

  const emitSplash = useCallback((originX?: number, originY?: number) => {
    const cx = originX ?? window.innerWidth / 2;
    const cy = originY ?? window.innerHeight / 2;
    const newParticles: Particle[] = [];

    // Water splashes
    for (let i = 0; i < 8; i++) {
      newParticles.push({
        id: particleId++,
        x: cx + (Math.random() - 0.5) * 200,
        y: cy + (Math.random() - 0.5) * 120,
        type: "splash",
        size: 8 + Math.random() * 14,
        delay: Math.random() * 0.3,
      });
    }

    // Starfish
    for (let i = 0; i < 3; i++) {
      newParticles.push({
        id: particleId++,
        x: cx + (Math.random() - 0.5) * 160,
        y: cy + 40,
        type: "starfish",
        size: 18 + Math.random() * 10,
        delay: Math.random() * 0.2,
      });
    }

    setParticles((prev) => [...prev, ...newParticles]);
    setTimeout(() => {
      setParticles((prev) =>
        prev.filter((p) => !newParticles.find((np) => np.id === p.id))
      );
    }, 1800);
  }, []);

  const emitBubbles = useCallback(() => {
    const newParticles: Particle[] = [];
    for (let i = 0; i < 20; i++) {
      newParticles.push({
        id: particleId++,
        x: Math.random() * window.innerWidth,
        y: window.innerHeight + 20,
        type: "bubble",
        size: 10 + Math.random() * 20,
        delay: Math.random() * 2,
      });
    }
    setParticles((prev) => [...prev, ...newParticles]);
    setTimeout(() => {
      setParticles((prev) =>
        prev.filter((p) => !newParticles.find((np) => np.id === p.id))
      );
    }, 5000);
  }, []);

  return { particles, emitSplash, emitBubbles };
}

export default function ParticleEffects({ particles }: { particles: Particle[] }) {
  if (particles.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {particles.map((p) => {
        if (p.type === "splash") {
          return (
            <div
              key={p.id}
              className="absolute animate-splash-drop rounded-full"
              style={{
                left: p.x,
                top: p.y,
                width: p.size,
                height: p.size,
                background: `hsl(199 89% 60% / 0.7)`,
                animationDelay: `${p.delay}s`,
              }}
            />
          );
        }
        if (p.type === "starfish") {
          return (
            <div
              key={p.id}
              className="absolute animate-starfish-rise text-center"
              style={{
                left: p.x,
                top: p.y,
                fontSize: p.size,
                animationDelay: `${p.delay}s`,
              }}
            >
              ⭐
            </div>
          );
        }
        if (p.type === "bubble") {
          return (
            <div
              key={p.id}
              className="absolute animate-bubble-float rounded-full border-2"
              style={{
                left: p.x,
                top: p.y,
                width: p.size,
                height: p.size,
                borderColor: `hsl(199 89% 60% / 0.5)`,
                background: `hsl(199 89% 70% / 0.15)`,
                animationDelay: `${p.delay}s`,
              }}
            />
          );
        }
        return null;
      })}
    </div>
  );
}
