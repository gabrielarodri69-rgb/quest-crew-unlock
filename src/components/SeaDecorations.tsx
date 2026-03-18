import { motion } from "framer-motion";

const decorations = [
  { emoji: "🐚", position: "top-1 -left-3", delay: 0 },
  { emoji: "⭐", position: "top-1 -right-3", delay: 0.2 },
  { emoji: "🐚", position: "bottom-1 -right-3", delay: 0.4 },
  { emoji: "⭐", position: "bottom-1 -left-3", delay: 0.1 },
];

export default function SeaDecorations() {
  return (
    <>
      {decorations.map((d, i) => (
        <motion.span
          key={i}
          className={`absolute ${d.position} text-xs opacity-40 pointer-events-none select-none`}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 0.4, scale: 1 }}
          transition={{ delay: d.delay + 0.3, type: "spring", damping: 12 }}
        >
          {d.emoji}
        </motion.span>
      ))}
    </>
  );
}
