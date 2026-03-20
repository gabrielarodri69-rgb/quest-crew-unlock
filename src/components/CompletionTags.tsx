import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

const TAGS = [
  "Concluído!",
  "Check!",
  "Boa!",
  "Feito!",
  "Top!",
  "Mandou bem!",
  "Arrasou!",
  // One Piece victory phrases
  "Kaizoku Ou ni ore wa naru! 👒",
  "Gomu Gomu no Victory! 🥊",
  "Nada aconteceu. ⚔️",
  "Yohohoho! 💀🎵",
  "SUUUPER! 🤖",
  "Isso é tão kawaii! 🩺",
  "Tudo pelo Nakama! 🏴‍☠️",
  "Vamos zarpar! ⛵",
];

interface CompletionTagsProps {
  show: boolean;
  x: number;
  y: number;
}

export default function CompletionTags({ show, x, y }: CompletionTagsProps) {
  const [tags, setTags] = useState<{ id: number; text: string; offsetX: number; offsetY: number }[]>([]);

  useEffect(() => {
    if (show) {
      const count = 2 + Math.floor(Math.random() * 2);
      const shuffled = [...TAGS].sort(() => Math.random() - 0.5).slice(0, count);
      setTags(
        shuffled.map((text, i) => ({
          id: Date.now() + i,
          text,
          offsetX: (Math.random() - 0.5) * 120,
          offsetY: -(30 + Math.random() * 80),
        }))
      );
      const timer = setTimeout(() => setTags([]), 1500);
      return () => clearTimeout(timer);
    }
  }, [show]);

  return (
    <AnimatePresence>
      {tags.map((tag) => (
        <motion.div
          key={tag.id}
          className="fixed z-50 pointer-events-none px-3 py-1.5 rounded-full bg-primary/90 text-primary-foreground font-display text-sm tracking-wide shadow-lg"
          style={{ left: x, top: y }}
          initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
          animate={{
            opacity: [0, 1, 1, 0],
            scale: [0, 1.2, 1, 0.8],
            x: tag.offsetX,
            y: tag.offsetY,
          }}
          exit={{ opacity: 0, scale: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        >
          {tag.text}
        </motion.div>
      ))}
    </AnimatePresence>
  );
}
