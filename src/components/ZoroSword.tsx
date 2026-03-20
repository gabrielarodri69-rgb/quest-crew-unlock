import { motion } from "framer-motion";

export default function ZoroSword({ className = "" }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 24 48"
      className={`w-5 h-10 ${className}`}
      initial={{ rotate: -15, opacity: 0 }}
      animate={{ rotate: [-15, -12, -15], opacity: 1 }}
      transition={{ rotate: { duration: 3, repeat: Infinity, ease: "easeInOut" }, opacity: { duration: 0.3 } }}
    >
      {/* Blade */}
      <rect x="10.5" y="2" width="3" height="28" rx="1.5" fill="hsl(210, 10%, 85%)" stroke="hsl(210, 10%, 60%)" strokeWidth="0.5" />
      {/* Blade shine */}
      <rect x="11" y="3" width="1" height="26" rx="0.5" fill="white" opacity="0.4" />
      {/* Guard (tsuba) */}
      <rect x="6" y="30" width="12" height="2.5" rx="1" fill="hsl(35, 60%, 40%)" />
      {/* Handle wrap */}
      <rect x="9.5" y="32.5" width="5" height="10" rx="1" fill="hsl(220, 30%, 25%)" />
      {/* Handle diamond pattern */}
      <path d="M10.5 34 L12 33 L13.5 34 L12 35 Z" fill="hsl(35, 60%, 45%)" opacity="0.7" />
      <path d="M10.5 37 L12 36 L13.5 37 L12 38 Z" fill="hsl(35, 60%, 45%)" opacity="0.7" />
      <path d="M10.5 40 L12 39 L13.5 40 L12 41 Z" fill="hsl(35, 60%, 45%)" opacity="0.7" />
      {/* Pommel */}
      <circle cx="12" cy="43.5" r="2" fill="hsl(35, 60%, 40%)" />
    </motion.svg>
  );
}
