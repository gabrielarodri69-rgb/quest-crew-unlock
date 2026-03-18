import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface Coin {
  id: number;
  x: number;
  size: number;
  duration: number;
  delay: number;
  rotation: number;
}

let coinId = 0;

export default function GoldCoins() {
  const [coins, setCoins] = useState<Coin[]>([]);

  useEffect(() => {
    const createCoin = () => {
      const newCoin: Coin = {
        id: coinId++,
        x: 10 + Math.random() * 80,
        size: 14 + Math.random() * 12,
        duration: 5 + Math.random() * 6,
        delay: 0,
        rotation: Math.random() * 360,
      };
      setCoins((prev) => [...prev.slice(-12), newCoin]);
    };

    for (let i = 0; i < 4; i++) {
      setTimeout(createCoin, i * 800);
    }

    const interval = setInterval(createCoin, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {coins.map((c) => (
        <motion.div
          key={c.id}
          className="absolute"
          style={{
            left: `${c.x}%`,
            top: -c.size,
            width: c.size,
            height: c.size,
          }}
          initial={{ y: 0, opacity: 0, rotate: c.rotation }}
          animate={{
            y: window.innerHeight + c.size + 40,
            opacity: [0, 0.9, 0.9, 0],
            rotate: c.rotation + 360,
          }}
          transition={{
            duration: c.duration,
            ease: "easeIn",
            delay: c.delay,
          }}
          onAnimationComplete={() =>
            setCoins((prev) => prev.filter((p) => p.id !== c.id))
          }
        >
          {/* Gold coin SVG */}
          <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="16" cy="16" r="14" fill="hsl(48, 96%, 53%)" stroke="hsl(35, 80%, 40%)" strokeWidth="2" />
            <circle cx="16" cy="16" r="10" fill="hsl(48, 96%, 60%)" />
            <text x="16" y="21" textAnchor="middle" fill="hsl(35, 80%, 30%)" fontSize="12" fontWeight="bold">$</text>
          </svg>
        </motion.div>
      ))}
    </div>
  );
}
