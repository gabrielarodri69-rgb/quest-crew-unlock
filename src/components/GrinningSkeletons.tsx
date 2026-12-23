import { useCrewState } from "@/lib/crewMood";

/**
 * Piratas esqueleto de sorriso amarelo, rindo do fracasso de quem deixou a tripulação morrer.
 * Só aparecem na Maldição. O card que recebe este componente precisa ser "relative".
 */
function Skeleton({ hat, hands = false, size }: { hat: "bandana" | "tricorn"; hands?: boolean; size: number }) {
  return (
    <svg width={size} height={size * 1.07} viewBox="0 0 60 64" className="skel" aria-hidden>
      {hat === "tricorn" && (
        <g>
          <path d="M4 20 Q30 -6 56 20 Q44 13 30 15 Q16 13 4 20Z" fill="#141016" stroke="#000" strokeWidth={1} />
          <path d="M9 18 Q30 7 51 18" fill="none" stroke="#c8a640" strokeWidth={1.4} />
          <circle cx={30} cy={9} r={3.2} fill="#e9dfc6" />
          <path d="M27 11 l6 -4 M27 7 l6 4" stroke="#141016" strokeWidth={0.9} />
        </g>
      )}
      <path d="M12 26 Q12 9 30 9 Q48 9 48 26 Q48 34 42 37 L42 42 L18 42 L18 37 Q12 34 12 26Z" fill="#e6dcc2" stroke="#3a3226" strokeWidth={1.2} />
      <path d="M14 30 Q16 38 22 38" fill="none" stroke="#b5a785" strokeWidth={1.4} />
      {hat === "bandana" && (
        <g>
          <path d="M12 23 Q12 8 30 8 Q48 8 48 23 Q30 17 12 23Z" fill="#7a1820" stroke="#2a0608" strokeWidth={1} />
          <circle cx={22} cy={15} r={1.1} fill="#e9dfc6" /><circle cx={33} cy={13} r={1.1} fill="#e9dfc6" /><circle cx={41} cy={17} r={1.1} fill="#e9dfc6" />
          <path d="M47 20 L56 16 L53 24Z M47 21 L57 25 L51 28Z" fill="#7a1820" stroke="#2a0608" strokeWidth={0.8} />
        </g>
      )}
      <ellipse cx={22.5} cy={27} rx={5.2} ry={5.6} fill="#120c08" />
      <ellipse cx={37.5} cy={27} rx={5.2} ry={5.6} fill="#120c08" />
      <circle className="skel-eye" cx={23} cy={27.5} r={1.7} fill="#ffd84a" />
      <circle className="skel-eye" cx={37} cy={27.5} r={1.7} fill="#ffd84a" />
      <path d="M30 31 L27.6 35.5 L32.4 35.5Z" fill="#120c08" />
      {/* sorriso largo de dentes amarelos */}
      <path d="M17 37 Q30 41 43 37 L42 39.5 Q30 43.5 18 39.5Z" fill="#d9b83c" stroke="#3a3226" strokeWidth={0.8} />
      <g className="skel-jaw">
        <path d="M18 40 Q30 44 42 40 L41 47 Q30 52 19 47Z" fill="#e6dcc2" stroke="#3a3226" strokeWidth={1.1} />
        <path d="M19.5 40.6 Q30 44.3 40.5 40.6 L40 43.5 Q30 47 20 43.5Z" fill="#d9b83c" stroke="#3a3226" strokeWidth={0.7} />
        {[23, 26.5, 30, 33.5, 37].map((x) => <line key={x} x1={x} y1={41.5} x2={x} y2={45} stroke="#3a3226" strokeWidth={0.6} />)}
      </g>
      {[22, 26, 30, 34, 38].map((x) => <line key={x} x1={x} y1={37.6} x2={x} y2={40.6} stroke="#3a3226" strokeWidth={0.6} />)}
      {hands && (
        <g fill="#e6dcc2" stroke="#3a3226" strokeWidth={0.8}>
          {[8, 12, 16].map((x) => <rect key={x} x={x} y={54} width={3.2} height={9} rx={1.6} />)}
          {[42, 46, 50].map((x) => <rect key={x} x={x} y={54} width={3.2} height={9} rx={1.6} />)}
        </g>
      )}
    </svg>
  );
}

export default function GrinningSkeletons({ small = false, flip = false }: { small?: boolean; flip?: boolean }) {
  const { mood } = useCrewState();
  if (mood !== "ghost") return null;
  const size = small ? 42 : 58;
  return (
    <div className="pointer-events-none absolute inset-0 z-[3]" aria-hidden>
      <span className="skel-peek absolute" style={{ top: -size * 0.72, [flip ? "left" : "right"]: small ? 70 : 24 }}>
        <Skeleton hat={flip ? "tricorn" : "bandana"} hands size={size} />
      </span>
      <span className="skel-peek-side absolute" style={{ bottom: -size * 0.28, [flip ? "right" : "left"]: -size * 0.38, animationDelay: "-1.3s" }}>
        <Skeleton hat={flip ? "bandana" : "tricorn"} size={size * 0.85} />
      </span>
    </div>
  );
}
