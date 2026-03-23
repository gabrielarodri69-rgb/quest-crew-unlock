import { motion } from "framer-motion";
import { Download, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import wallpaperImg from "@/assets/wanted-poster-luffy.jpg";

interface PremiumWallpaperProps {
  unlocked: boolean;
}

export default function PremiumWallpaper({ unlocked }: PremiumWallpaperProps) {
  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = wallpaperImg;
    link.download = "wallpaper-premium-one-piece.jpg";
    link.click();
  };

  return (
    <motion.div
      className="bg-card/80 backdrop-blur-sm rounded-2xl border border-border p-4 overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={unlocked ? { borderColor: "rgba(255,215,0,0.4)", boxShadow: "0 0 20px rgba(255,215,0,0.1)" } : {}}
    >
      <div className="flex items-center gap-2 mb-3">
        <Crown className="h-4 w-4" style={{ color: unlocked ? "#FFD700" : undefined }} />
        <p className="font-display text-sm tracking-wide" style={{ color: unlocked ? "#FFD700" : undefined }}>
          🖼️ Papel de Parede Premium
        </p>
      </div>

      <div className="relative rounded-xl overflow-hidden">
        <img
          src={wallpaperImg}
          alt="Premium Wallpaper"
          className={`w-full h-40 object-cover transition-all ${!unlocked ? "grayscale blur-sm" : ""}`}
        />
        {!unlocked && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40">
            <span className="text-2xl mb-1">🔒</span>
            <p className="text-xs text-white/80 text-center px-4">
              Complete todas as tarefas e quests do mês para desbloquear
            </p>
          </div>
        )}
      </div>

      {unlocked && (
        <Button
          onClick={handleDownload}
          size="sm"
          className="w-full mt-3"
          style={{ backgroundColor: "#FFD700", color: "#0a1932" }}
        >
          <Download className="h-3 w-3 mr-1" /> Baixar Wallpaper
        </Button>
      )}
    </motion.div>
  );
}
