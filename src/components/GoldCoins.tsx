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
        size: 18 + Math.random() * 14,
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
          {/* One Piece Berry coin */}
          <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="20" cy="20" r="18" fill="hsl(48, 96%, 53%)" stroke="hsl(35, 80%, 35%)" strokeWidth="2.5" />
            <circle cx="20" cy="20" r="14" fill="hsl(48, 96%, 60%)" />
            <circle cx="20" cy="20" r="12" fill="none" stroke="hsl(35, 80%, 40%)" strokeWidth="0.8" />
            {/* Berry symbol ₿ - stylized B with lines */}
            <text x="20" y="17" textAnchor="middle" fill="hsl(35, 80%, 28%)" fontSize="13" fontWeight="bold" fontFamily="serif">B</text>
            {/* Horizontal strike-through lines (berry symbol style) */}
            <line x1="14" y1="14" x2="26" y2="14" stroke="hsl(35, 80%, 28%)" strokeWidth="1.2" />
            <line x1="14" y1="24" x2="26" y2="24" stroke="hsl(35, 80%, 28%)" strokeWidth="1.2" />
            {/* Shine effect */}
            <ellipse cx="14" cy="14" rx="3" ry="5" fill="white" opacity="0.25" transform="rotate(-30 14 14)" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}
