/** Marcas do mar: o X de ossos dos dias falhados e o tentáculo das semanas perdidas. */

function Bone({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
  const nx = (-dy / len) * 2.6, ny = (dx / len) * 2.6;
  const knobs = [
    [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny],
  ];
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#0b0f17" strokeWidth={7.5} strokeLinecap="round" />
      {knobs.map(([x, y], i) => <circle key={`o${i}`} cx={x} cy={y} r={4.4} fill="#0b0f17" />)}
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#e9dfc6" strokeWidth={4.2} strokeLinecap="round" />
      {knobs.map(([x, y], i) => <circle key={`k${i}`} cx={x} cy={y} r={3} fill="#e9dfc6" />)}
      <line x1={x1 + dx * 0.25} y1={y1 + dy * 0.25 - 1} x2={x1 + dx * 0.7} y2={y1 + dy * 0.7 - 1} stroke="#ffffff" strokeOpacity={0.5} strokeWidth={1.2} strokeLinecap="round" />
    </g>
  );
}

export function BonesX({ size = 36, className = "", label }: { size?: number; className?: string; label?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <Bone x1={9} y1={9} x2={31} y2={31} />
      <Bone x1={31} y1={9} x2={9} y2={31} />
    </svg>
  );
}

/** Contorno de um tentáculo que afina e ondula, com ventosas na parte de baixo */
function tentacle(len: number, amp: number, waves: number, w0: number, w1: number) {
  const top: string[] = [];
  const bot: string[] = [];
  const suckers: { x: number; y: number; r: number }[] = [];
  const n = 70;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = t * len;
    const y = Math.sin(t * waves * Math.PI * 2) * amp * (0.4 + t * 0.6);
    const slope = Math.cos(t * waves * Math.PI * 2) * amp * waves * Math.PI * 2 / len;
    const m = Math.hypot(1, slope);
    const nx = -slope / m, ny = 1 / m;
    const w = (w0 + (w1 - w0) * Math.pow(t, 0.8)) / 2;
    top.push(`${(x - nx * w).toFixed(1)} ${(y - ny * w).toFixed(1)}`);
    bot.push(`${(x + nx * w).toFixed(1)} ${(y + ny * w).toFixed(1)}`);
    if (i % 5 === 2 && t < 0.85) suckers.push({ x: x + nx * w * 0.55, y: y + ny * w * 0.55, r: Math.max(1.2, w * 0.38) });
  }
  return { d: `M${top.join("L")}L${bot.reverse().join("L")}Z`, suckers };
}

export function Tentacle({ length = 400, amp = 9, waves = 2.2, thick = 18, className = "", style }: {
  length?: number; amp?: number; waves?: number; thick?: number; className?: string; style?: React.CSSProperties;
}) {
  const { d, suckers } = tentacle(length, amp, waves, thick, 2);
  const pad = amp + thick;
  return (
    <svg viewBox={`-4 ${-pad} ${length + 8} ${pad * 2}`} className={className} style={style} preserveAspectRatio="none" aria-hidden>
      <path d={d} fill="#040509" stroke="#3a2a48" strokeWidth={1.4} />
      <path d={d} fill="none" stroke="#6b4c86" strokeOpacity={0.35} strokeWidth={0.8} transform="translate(0 -1.5)" />
      {suckers.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#1c1426" stroke="#5c4470" strokeWidth={0.7} />
      ))}
    </svg>
  );
}
