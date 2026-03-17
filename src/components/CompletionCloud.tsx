import { motion, AnimatePresence } from "framer-motion";
import { bonusCharacter } from "@/data/quests";

const celebrations = [
  "Missão Cumprida!",
  "Rei dos Piratas!",
  "Nakama de Verdade!",
  "Grand Line Conquistada!",
  "Yonkou Level!",
];

const bonusAdventures = [
  { emoji: "📖", text: "Ler 10 páginas" },
  { emoji: "🧘", text: "Meditar por 5 min" },
  { emoji: "🚶", text: "Caminhar 15 min" },
  { emoji: "✍️", text: "Escrever no diário" },
  { emoji: "🎵", text: "Ouvir uma música nova" },
];

interface CompletionCloudProps {
  visible: boolean;
  onClose: () => void;
}

export default function CompletionCloud({ visible, onClose }: CompletionCloudProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-foreground/30 backdrop-blur-sm" />

          {/* Cloud */}
          <motion.div
            className="relative z-10 w-full max-w-md"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", damping: 12, stiffness: 100 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cloud shape */}
            <div className="relative rounded-[3rem] bg-card shadow-2xl border border-border overflow-hidden">
              {/* Cloud bumps decoration */}
              <div className="absolute -top-6 left-1/4 h-14 w-20 rounded-full bg-card border border-border" />
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 h-16 w-24 rounded-full bg-card border border-border" />
              <div className="absolute -top-5 right-1/4 h-12 w-18 rounded-full bg-card border border-border" />

              <div className="relative px-6 pt-10 pb-6 text-center">
                {/* Usopp icon */}
                <motion.div
                  className="mx-auto mb-4 h-20 w-20 rounded-full overflow-hidden shadow-lg"
                  initial={{ rotate: -20, scale: 0 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ delay: 0.3, type: "spring", damping: 10 }}
                  style={{
                    boxShadow: "0 0 20px hsl(35 80% 50% / 0.5)",
                  }}
                >
                  <img
                    src={bonusCharacter.image}
                    alt="Usopp"
                    className="h-full w-full object-cover"
                  />
                </motion.div>

                {/* Celebration tags */}
                <div className="flex flex-wrap justify-center gap-2 mb-6">
                  {celebrations.map((text, i) => (
                    <motion.span
                      key={text}
                      className="rounded-full px-3 py-1 font-display text-sm tracking-wide"
                      style={{
                        background: "hsl(217 91% 60% / 0.15)",
                        color: "hsl(217 91% 50%)",
                        border: "1px solid hsl(217 91% 60% / 0.3)",
                      }}
                      initial={{ opacity: 0, y: 20, scale: 0.8 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ delay: 0.4 + i * 0.1, type: "spring" }}
                    >
                      {text}
                    </motion.span>
                  ))}
                </div>

                {/* Bonus Adventures */}
                <h3 className="font-display text-lg tracking-wide text-foreground mb-3">
                  🏴‍☠️ Novas Aventuras
                </h3>
                <div className="space-y-2">
                  {bonusAdventures.map((adv, i) => (
                    <motion.div
                      key={adv.text}
                      className="rounded-lg bg-muted/60 px-4 py-2 text-sm font-body text-foreground flex items-center gap-2"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.8 + i * 0.1 }}
                    >
                      <span className="text-base">{adv.emoji}</span>
                      {adv.text}
                    </motion.div>
                  ))}
                </div>

                <motion.button
                  onClick={onClose}
                  className="mt-5 rounded-lg bg-primary px-6 py-2 font-display text-base tracking-wide text-primary-foreground"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Zarpar! ⛵
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
