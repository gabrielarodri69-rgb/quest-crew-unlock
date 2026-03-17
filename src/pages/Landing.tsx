import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import goingMerry from "@/assets/going-merry.jpg";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center">
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${goingMerry})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(210,80%,15%)]/90 via-[hsl(210,80%,15%)]/40 to-transparent" />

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
          Grand Line Daily Quest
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

        <motion.button
          onClick={() => navigate("/quests")}
          className="mt-4 flex items-center gap-3 rounded-full bg-primary px-8 py-4 font-display text-xl tracking-wide text-primary-foreground shadow-lg shadow-primary/40 hover:shadow-xl hover:shadow-primary/50 transition-shadow"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, type: "spring", damping: 12 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {/* Ship in a bottle icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 64 64"
            className="w-8 h-8"
            fill="none"
          >
            {/* Bottle */}
            <rect x="10" y="20" width="44" height="28" rx="14" stroke="currentColor" strokeWidth="2.5" />
            <rect x="26" y="12" width="12" height="10" rx="3" stroke="currentColor" strokeWidth="2.5" />
            {/* Cork */}
            <rect x="28" y="14" width="8" height="4" rx="1.5" fill="currentColor" opacity="0.4" />
            {/* Ship hull */}
            <path d="M22 40 C22 40 26 44 32 44 C38 44 42 40 42 40" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            {/* Mast */}
            <line x1="32" y1="26" x2="32" y2="40" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            {/* Sail */}
            <path d="M32 26 C32 26 38 29 38 33 L32 33 Z" fill="currentColor" opacity="0.6" />
            <path d="M32 26 C32 26 26 29 26 33 L32 33 Z" fill="currentColor" opacity="0.3" />
            {/* Flag */}
            <path d="M32 26 L36 24 L32 22" fill="currentColor" opacity="0.5" />
            {/* Water */}
            <path d="M20 38 Q24 36 28 38 Q32 40 36 38 Q40 36 44 38" stroke="currentColor" strokeWidth="1.5" opacity="0.4" strokeLinecap="round" />
          </svg>
          Iniciar Aventura
        </motion.button>
      </motion.div>

      {/* Floating clouds */}
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-primary-foreground/20 blur-xl"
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
