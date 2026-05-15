import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Skull } from "lucide-react";
import goingMerry from "@/assets/going-merry.jpg";
import OceanBackground from "@/components/OceanBackground";
import GoldCoins from "@/components/GoldCoins";

export default function Landing() {
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center">
      <OceanBackground />
      <GoldCoins />

      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat z-[1]"
        style={{ backgroundImage: `url(${goingMerry})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(210,80%,8%)]/95 via-[hsl(210,80%,12%)]/60 to-transparent z-[1]" />

      {/* Content */}
      <motion.div
        className="relative z-10 max-w-md mx-auto px-6 text-center flex flex-col items-center gap-8"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <motion.h1
          className="font-display text-4xl md:text-5xl tracking-wide text-primary-foreground drop-shadow-lg"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3, type: "spring", damping: 10 }}
        >
          Manual de Bordo — Sua Agenda Diária de Aventuras
        </motion.h1>

        <motion.p
          className="text-lg md:text-xl leading-relaxed text-primary-foreground/90 drop-shadow-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          Bem-vindo tripulante, esse é sua agenda de acompanhamentos diários.
          Vamos em busca de descobrir novas ilhas?! 💪
          <br />
          <br />
          Estou te esperando pra começarmos nossa navegação 🧭, vamos lá?
        </motion.p>

        {/* Iniciar Button with pirate flag on hover + water wave border */}
        <motion.button
          onClick={() => navigate("/register")}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onTouchStart={() => setIsHovered(true)}
          onTouchEnd={() => setIsHovered(false)}
          className="relative mt-4 flex items-center gap-3 rounded-full bg-primary px-8 py-4 font-display text-xl tracking-wide text-primary-foreground transition-shadow overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, type: "spring", damping: 12 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          style={{
            boxShadow: isHovered
              ? "0 0 30px 8px hsl(230, 70%, 25%), 0 8px 40px hsl(230, 70%, 20%)"
              : "0 4px 20px hsl(var(--primary) / 0.4)",
          }}
        >
          {/* Water wave overlay on hover */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: "linear-gradient(180deg, transparent 40%, hsl(199, 80%, 60% / 0.3) 100%)",
              borderRadius: "9999px",
            }}
            animate={{
              y: isHovered ? [4, -2, 4] : 20,
              opacity: isHovered ? 1 : 0,
            }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* Pirate flag icon on hover, ship icon otherwise */}
          <motion.div
            animate={{ rotate: isHovered ? [0, -10, 10, 0] : 0 }}
            transition={{ duration: 0.5 }}
          >
            {isHovered ? (
              <Skull className="w-7 h-7" />
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 64 64"
                className="w-8 h-8"
                fill="none"
              >
                <rect x="10" y="20" width="44" height="28" rx="14" stroke="currentColor" strokeWidth="2.5" />
                <rect x="26" y="12" width="12" height="10" rx="3" stroke="currentColor" strokeWidth="2.5" />
                <rect x="28" y="14" width="8" height="4" rx="1.5" fill="currentColor" opacity="0.4" />
                <path d="M22 40 C22 40 26 44 32 44 C38 44 42 40 42 40" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <line x1="32" y1="26" x2="32" y2="40" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <path d="M32 26 C32 26 38 29 38 33 L32 33 Z" fill="currentColor" opacity="0.6" />
                <path d="M32 26 C32 26 26 29 26 33 L32 33 Z" fill="currentColor" opacity="0.3" />
                <path d="M32 26 L36 24 L32 22" fill="currentColor" opacity="0.5" />
                <path d="M20 38 Q24 36 28 38 Q32 40 36 38 Q40 36 44 38" stroke="currentColor" strokeWidth="1.5" opacity="0.4" strokeLinecap="round" />
              </svg>
            )}
          </motion.div>
          <span className="relative z-10">Iniciar Aventura</span>
        </motion.button>
      </motion.div>

      {/* Floating clouds */}
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-primary-foreground/10 blur-xl z-[2]"
          style={{
            width: 120 + i * 60,
            height: 40 + i * 20,
            top: `${10 + i * 12}%`,
          }}
          animate={{ x: ["-10vw", "110vw"] }}
          transition={{
            duration: 25 + i * 10,
            repeat: Infinity,
            ease: "linear",
            delay: i * 5,
          }}
        />
      ))}
    </div>
  );
}
