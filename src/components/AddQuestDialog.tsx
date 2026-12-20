import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X } from "lucide-react";

const colorOptions = [
  { label: "Azul", value: "hsl(199 89% 48%)", tw: "bg-crew-jinbe" },
  { label: "Roxo", value: "hsl(274 72% 33%)", tw: "bg-crew-robin" },
  { label: "Amarelo", value: "hsl(48 96% 53%)", tw: "bg-crew-sanji" },
  { label: "Laranja", value: "hsl(25 95% 53%)", tw: "bg-crew-nami" },
  { label: "Vermelho", value: "hsl(0 86% 59%)", tw: "bg-crew-luffy" },
  { label: "Verde", value: "hsl(138 56% 28%)", tw: "bg-crew-zoro" },
  { label: "Rosa", value: "hsl(330 81% 60%)", tw: "bg-crew-chopper" },
  { label: "Ciano", value: "hsl(187 94% 43%)", tw: "bg-crew-franky" },
];

export interface CustomQuest {
  id: string;
  title: string;
  color: string;
}

interface AddQuestDialogProps {
  onAdd: (quest: CustomQuest) => void;
}

export default function AddQuestDialog({ onAdd }: AddQuestDialogProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [selectedColor, setSelectedColor] = useState(colorOptions[0].value);

  const handleSubmit = () => {
    if (!title.trim()) return;
    onAdd({
      id: `custom-${Date.now()}`,
      title: title.trim(),
      color: selectedColor,
    });
    setTitle("");
    setSelectedColor(colorOptions[0].value);
    setOpen(false);
  };

  return (
    <>
      <motion.button
        onClick={() => setOpen(true)}
        className="fixed bottom-4 left-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg"
        whileHover={{ scale: 1.15, rotate: 90 }}
        whileTap={{ scale: 0.9 }}
        aria-label="Adicionar tarefa personalizada"
        title="Adicionar tarefa personalizada"
      >
        <Plus className="h-6 w-6" />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-2xl"
              initial={{ scale: 0.8, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 30 }}
              transition={{ type: "spring", damping: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl tracking-wide text-foreground">
                  Nova Aventura
                </h2>
                <button onClick={() => setOpen(false)} aria-label="Fechar diálogo">
                  <X className="h-5 w-5 text-muted-foreground" />
                </button>
              </div>

              <label htmlFor="custom-quest-title" className="sr-only">Nome da tarefa</label>
              <input
                id="custom-quest-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                placeholder="Nome da tarefa..."
                aria-label="Nome da tarefa"
                className="mb-4 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              />

              <p className="text-xs font-body text-muted-foreground mb-2">
                Escolha a cor:
              </p>
              <div className="flex flex-wrap gap-2 mb-5">
                {colorOptions.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => setSelectedColor(c.value)}
                    className={`h-8 w-8 rounded-full border-2 transition-all ${c.tw} ${
                      selectedColor === c.value
                        ? "border-foreground scale-110"
                        : "border-transparent opacity-60"
                    }`}
                    title={c.label}
                  />
                ))}
              </div>

              <motion.button
                onClick={handleSubmit}
                className="w-full rounded-lg bg-primary py-2 font-display text-lg tracking-wide text-primary-foreground"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
              >
                Adicionar
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
