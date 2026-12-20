import { useRef } from "react";
import { motion } from "framer-motion";
import { Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import CrewPortrait from "@/components/CrewPortrait";
import { CREW_IDS } from "@/data/crew";

interface VictoryCardProps {
  userName: string;
  weekNumber: number;
  onClose: () => void;
}

/** Cartão de semana fechada, com três tripulantes comemorando. Pode ser baixado. */
export default function VictoryCard({ userName, weekNumber, onClose }: VictoryCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const trio = [0, 4, 8].map((n) => CREW_IDS[(weekNumber + n) % CREW_IDS.length]);

  const download = async () => {
    if (!cardRef.current) return;
    const { default: html2canvas } = await import("html2canvas");
    const canvas = await html2canvas(cardRef.current, { backgroundColor: "#0b0f17", scale: 2 });
    const a = document.createElement("a");
    a.download = `semana-${weekNumber}-manual-de-bordo.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="vitoria-titulo"
      onClick={onClose}
    >
      <motion.div
        className="w-full max-w-md"
        initial={{ scale: 0.85, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div ref={cardRef} className="overflow-hidden rounded-3xl border border-primary/40 bg-card p-6 text-center">
          <div className="flex justify-center">
            {trio.map((id, i) => (
              <div key={id} className={`overflow-hidden rounded-full border-4 border-card ${i === 1 ? "z-[1] -mx-3 -mt-2" : "mt-4"}`}>
                <CrewPortrait id={id} mood="week" feeling="calm" size={i === 1 ? 120 : 92} />
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm font-extrabold uppercase text-muted-foreground">Semana {weekNumber}</p>
          <h2 id="vitoria-titulo" className="font-display text-4xl leading-tight">O mar lembrou o seu lugar</h2>
          <p className="mt-2 text-muted-foreground">
            {userName} fechou todas as tarefas da semana. A tripulação deixou mais um selo no diário.
          </p>
        </div>
        <div className="mt-3 flex gap-2">
          <Button onClick={download} className="h-11 flex-1"><Download className="mr-2 h-4 w-4" aria-hidden /> Baixar cartão</Button>
          <Button variant="outline" onClick={onClose} className="h-11" aria-label="Fechar"><X className="h-4 w-4" aria-hidden /></Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
