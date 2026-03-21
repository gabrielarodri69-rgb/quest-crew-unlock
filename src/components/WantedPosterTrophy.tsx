import { motion } from "framer-motion";
import wantedPoster from "@/assets/wanted-poster.jpg";

interface WantedPosterTrophyProps {
  title: string;
  weekNumber: number;
  date: string;
}

export default function WantedPosterTrophy({ title, weekNumber, date }: WantedPosterTrophyProps) {
  return (
    <motion.div
      className="relative rounded-2xl overflow-hidden border-2 border-yellow-600/60 bg-card/90 backdrop-blur-sm shadow-lg"
      style={{
        boxShadow: "0 8px 30px -5px rgba(255, 215, 0, 0.3), 0 4px 15px -3px rgba(0,0,0,0.2)",
      }}
      initial={{ opacity: 0, scale: 0.8, rotateY: -20 }}
      animate={{ opacity: 1, scale: 1, rotateY: 0 }}
      transition={{ type: "spring", damping: 12 }}
      whileHover={{ scale: 1.03, rotateY: 5 }}
    >
      {/* Wanted poster background */}
      <div className="relative h-32 overflow-hidden">
        <img
          src={wantedPoster}
          alt="Wanted Poster"
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-card/95" />
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="font-display text-2xl tracking-widest" style={{ color: "#FFD700" }}>
            WANTED
          </p>
          <p className="font-display text-sm tracking-wider text-yellow-300/80">
            DEAD OR ALIVE
          </p>
        </div>
      </div>
      
      {/* Trophy info */}
      <div className="p-3 text-center">
        <p className="font-display text-sm tracking-wide text-foreground">{title}</p>
        <p className="text-xs text-muted-foreground mt-1">
          Semana {weekNumber} • {date}
        </p>
        <div className="flex items-center justify-center gap-1 mt-2">
          <span className="text-lg">🏆</span>
          <span className="font-display text-xs tracking-wider" style={{ color: "#FFD700" }}>
            CONQUISTADO
          </span>
        </div>
      </div>
    </motion.div>
  );
}
