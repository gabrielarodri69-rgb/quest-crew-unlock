/** Dobrão pirata: caveira e ossos cruzados cunhados no ouro. */
export default function PirateCoin({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={className} aria-hidden>
      <circle cx="20" cy="20" r="18.5" fill="#c99a2e" stroke="#6b4a12" strokeWidth="1.6" />
      <circle cx="20" cy="20" r="15" fill="#e8bf52" />
      <circle cx="20" cy="20" r="13.2" fill="none" stroke="#a87b1e" strokeWidth="0.9" strokeDasharray="1.4 1.6" />
      <g stroke="#7a5512" strokeWidth="2.4" strokeLinecap="round">
        <line x1="11.5" y1="25" x2="28.5" y2="31" />
        <line x1="28.5" y1="25" x2="11.5" y2="31" />
      </g>
      <path d="M13.5 18.5Q13 10 20 10Q27 10 26.5 18.5L24.5 20V23.5H15.5V20z" fill="#7a5512" />
      <circle cx="17.2" cy="17" r="2.2" fill="#e8bf52" />
      <circle cx="22.8" cy="17" r="2.2" fill="#e8bf52" />
      <path d="M19.2 20.6l.8-1.4.8 1.4z" fill="#e8bf52" />
      <path d="M17.5 23.5v-1.6M20 23.5v-1.6M22.5 23.5v-1.6" stroke="#e8bf52" strokeWidth="0.9" />
      <ellipse cx="13.5" cy="12.5" rx="2.6" ry="4.5" fill="#fff" opacity="0.28" transform="rotate(-35 13.5 12.5)" />
    </svg>
  );
}
