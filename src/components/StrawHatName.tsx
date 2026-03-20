import { motion } from "framer-motion";

interface StrawHatNameProps {
  name: string;
  className?: string;
}

export default function StrawHatName({ name, className = "" }: StrawHatNameProps) {
  const firstLetter = name.charAt(0);
  const rest = name.slice(1);

  return (
    <span className={`relative inline-flex items-baseline ${className}`}>
      <span className="relative inline-block">
        {/* Straw hat SVG positioned above the first letter */}
        <motion.svg
          viewBox="0 0 40 20"
          className="absolute -top-[14px] left-1/2 -translate-x-1/2 w-8 h-4"
          initial={{ rotate: -5 }}
          animate={{ rotate: [-5, 3, -5] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Hat brim */}
          <ellipse cx="20" cy="17" rx="19" ry="4" fill="hsl(42, 80%, 65%)" stroke="hsl(35, 70%, 45%)" strokeWidth="0.8" />
          {/* Hat dome */}
          <path d="M8 17 Q8 4 20 3 Q32 4 32 17" fill="hsl(45, 85%, 72%)" stroke="hsl(35, 70%, 45%)" strokeWidth="0.8" />
          {/* Red band */}
          <rect x="8" y="13" width="24" height="3.5" rx="1" fill="hsl(0, 75%, 50%)" />
        </motion.svg>
        {firstLetter}
      </span>
      {rest}
    </span>
  );
}
