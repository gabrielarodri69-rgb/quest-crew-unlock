import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import PirateCoin from "@/components/PirateCoin";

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

    // Sem queda contínua para quem pediu menos movimento
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let i = 0; i < 4; i++) {
      setTimeout(createCoin, i * 800);
    }

    const interval = setInterval(createCoin, 4000);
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
            opacity: [0, 0.55, 0.55, 0],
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
          <PirateCoin size={c.size} />
        </motion.div>
      ))}
    </div>
  );
}
