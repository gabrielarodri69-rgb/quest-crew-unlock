import { useRef } from "react";
import { motion } from "framer-motion";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import crewImage from "@/assets/one-piece-crew.jpg";

interface VictoryCardProps {
  userName: string;
  weekNumber: number;
  onClose: () => void;
}

export default function VictoryCard({ userName, weekNumber, onClose }: VictoryCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (!cardRef.current) return;
    try {
      const { default: html2canvas } = await import("html2canvas");
      const canvas = await html2canvas(cardRef.current, { backgroundColor: null, scale: 2 });
      const link = document.createElement("a");
      link.download = `vitoria-semana-${weekNumber}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      // Fallback: create a simple canvas-based image
      const canvas = document.createElement("canvas");
      canvas.width = 600;
      canvas.height = 400;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#0a1932";
      ctx.fillRect(0, 0, 600, 400);
      ctx.strokeStyle = "#FFD700";
      ctx.lineWidth = 6;
      ctx.strokeRect(10, 10, 580, 380);
      ctx.fillStyle = "#FFD700";
      ctx.font = "bold 32px serif";
      ctx.textAlign = "center";
      ctx.fillText("🏆 VITÓRIA! 🏆", 300, 100);
      ctx.font = "24px serif";
      ctx.fillText(userName, 300, 180);
      ctx.fillStyle = "#ffffff";
      ctx.font = "18px sans-serif";
      ctx.fillText(`Semana ${weekNumber} Completa!`, 300, 240);
      ctx.fillText("Missão Cumprida, Capitão!", 300, 280);
      const link = document.createElement("a");
      link.download = `vitoria-semana-${weekNumber}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="max-w-sm w-full"
        initial={{ scale: 0.7, rotateY: -30 }}
        animate={{ scale: 1, rotateY: 0 }}
        exit={{ scale: 0.7, opacity: 0 }}
        transition={{ type: "spring", damping: 12 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          ref={cardRef}
          className="relative rounded-2xl overflow-hidden p-1"
          style={{
            background: "linear-gradient(135deg, #FFD700, #DAA520, #FFD700, #B8860B, #FFD700)",
          }}
        >
          <div className="bg-slate-900 rounded-xl p-6 text-center">
            <img
              src={crewImage}
              alt="One Piece Crew"
              className="w-full h-32 object-cover rounded-lg mb-4 opacity-80"
            />
            <p className="text-3xl mb-2">🏆</p>
            <h2 className="font-display text-2xl tracking-wider mb-2" style={{ color: "#FFD700" }}>
              VITÓRIA!
            </h2>
            <p className="font-display text-lg tracking-wide text-white mb-1">{userName}</p>
            <p className="text-sm text-slate-300">Semana {weekNumber} — Todas as tarefas e quests concluídas!</p>
            <p className="text-xs mt-2" style={{ color: "#FFD700" }}>
              Missão Cumprida, Capitão! 👒
            </p>
          </div>
        </div>

        <div className="flex gap-2 mt-3">
          <Button onClick={handleDownload} className="flex-1" style={{ backgroundColor: "#FFD700", color: "#0a1932" }}>
            <Download className="h-4 w-4 mr-1" /> Baixar Imagem
          </Button>
          <Button variant="outline" onClick={onClose} className="text-white border-white/30">
            Fechar
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
