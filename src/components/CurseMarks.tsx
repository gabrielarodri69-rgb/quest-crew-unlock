import { useId } from "react";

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

interface Pt { x: number; y: number; nx: number; ny: number; w: number; t: number; a: number }

/** Linha central de um tentáculo que afina e ondula; n aponta para baixo (lado das ventosas) */
function spine(len: number, amp: number, waves: number, w0: number, w1: number) {
  const pts: Pt[] = [];
  const n = 90;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = t * len;
    const y = Math.sin(t * waves * Math.PI * 2) * amp * (0.45 + t * 0.55);
    const slope = (Math.cos(t * waves * Math.PI * 2) * amp * (0.45 + t * 0.55) * waves * Math.PI * 2) / len;
    const m = Math.hypot(1, slope);
    // grosso na base, incha um pouco no meio e afina rápido na ponta
    const w = (w1 + (w0 - w1) * (1 - Math.pow(t, 1.6)) * (1 + 0.12 * Math.sin(t * Math.PI))) / 2;
    pts.push({ x, y, nx: -slope / m, ny: 1 / m, w, t, a: (Math.atan(slope) * 180) / Math.PI });
  }
  return pts;
}

const f = (v: number) => v.toFixed(1);
const side = (p: Pt, k: number) => ({ x: p.x + p.nx * p.w * k, y: p.y + p.ny * p.w * k });

/** Concha em leque (vieira), centrada em 0,0 */
function Scallop({ s }: { s: number }) {
  const ribs = [-0.5, -0.25, 0, 0.25, 0.5];
  return (
    <g>
      <path d={`M0 ${f(s * 0.45)} L${f(-s * 0.62)} ${f(-s * 0.18)} A${f(s * 0.66)} ${f(s * 0.66)} 0 0 1 ${f(s * 0.62)} ${f(-s * 0.18)} Z`} fill="#c9b48f" stroke="#4a3a2a" strokeWidth={0.9} />
      {ribs.map((r) => <line key={r} x1={0} y1={s * 0.45} x2={r * s * 1.1} y2={-s * 0.42 + Math.abs(r) * s * 0.3} stroke="#7d6648" strokeWidth={0.7} />)}
      <rect x={-s * 0.2} y={s * 0.36} width={s * 0.4} height={s * 0.2} rx={1} fill="#a48d68" stroke="#4a3a2a" strokeWidth={0.6} />
      <path d={`M${f(-s * 0.3)} ${f(-s * 0.3)} Q0 ${f(-s * 0.52)} ${f(s * 0.3)} ${f(-s * 0.3)}`} fill="none" stroke="#fff" strokeOpacity={0.45} strokeWidth={0.8} />
    </g>
  );
}

/** Caracol do mar em espiral */
function Snail({ s }: { s: number }) {
  return (
    <g>
      <circle r={s * 0.48} fill="#8c7356" stroke="#3a2c1f" strokeWidth={0.9} />
      <path d={`M0 0 m${f(s * 0.08)} 0 a${f(s * 0.1)} ${f(s * 0.1)} 0 1 0 ${f(-s * 0.2)} 0 a${f(s * 0.2)} ${f(s * 0.2)} 0 1 0 ${f(s * 0.4)} 0 a${f(s * 0.32)} ${f(s * 0.32)} 0 1 0 ${f(-s * 0.64)} 0`} fill="none" stroke="#3a2c1f" strokeWidth={0.9} />
      <circle cx={-s * 0.18} cy={-s * 0.22} r={s * 0.08} fill="#fff" fillOpacity={0.5} />
    </g>
  );
}

/** Cracas: pequenos cones agrupados */
function Barnacles({ s }: { s: number }) {
  return (
    <g>
      {[[0, 0, 1], [s * 0.42, s * 0.12, 0.75], [-s * 0.38, s * 0.16, 0.65]].map(([x, y, k], i) => (
        <g key={i} transform={`translate(${f(x)} ${f(y)})`}>
          <circle r={s * 0.26 * k} fill="#8a8578" stroke="#2c2a25" strokeWidth={0.6} />
          <circle r={s * 0.1 * k} fill="#1a1713" />
        </g>
      ))}
    </g>
  );
}

/**
 * Tentáculo do mar: grosso, molhado, com ventosas, conchas, cracas e algas grudadas.
 * decor=false desenha só o corpo (para tamanhos bem pequenos).
 */
export function Tentacle({ length = 400, amp = 9, waves = 2.2, thick = 18, tip = 3, decor = true, className = "", style }: {
  length?: number; amp?: number; waves?: number; thick?: number; tip?: number; decor?: boolean; className?: string; style?: React.CSSProperties;
}) {
  const uid = useId().replace(/:/g, "");
  const pts = spine(length, amp, waves, thick, tip);
  const top = pts.map((p) => side(p, -1));
  const bot = pts.map((p) => side(p, 1));
  const belly = `M${pts.map((p) => side(p, 0.12)).map((q) => `${f(q.x)} ${f(q.y)}`).join("L")}L${pts.map((p) => side(p, 0.96)).reverse().map((q) => `${f(q.x)} ${f(q.y)}`).join("L")}Z`;
  const gloss = `M${pts.map((p) => side(p, -0.96)).map((q) => `${f(q.x)} ${f(q.y)}`).join("L")}L${pts.map((p) => side(p, -0.35)).reverse().map((q) => `${f(q.x)} ${f(q.y)}`).join("L")}Z`;
  const d = `M${top.map((q) => `${f(q.x)} ${f(q.y)}`).join("L")}L${bot.reverse().map((q) => `${f(q.x)} ${f(q.y)}`).join("L")}Z`;
  const pick = (from: number, to: number, every: number) => pts.filter((p, i) => p.t >= from && p.t <= to && i % every === 0);
  const suckers = pick(0.03, 0.92, 4);
  const sheen = pts.filter((p) => p.t < 0.93).map((p) => side(p, -0.55));
  const drips = pick(0.08, 0.8, 13);
  // posições fixas para conchas, algas e cracas (sempre iguais para o mesmo tamanho)
  const at = (t: number) => pts[Math.round(t * (pts.length - 1))];
  const shells = [{ t: 0.13, k: "scallop" }, { t: 0.36, k: "snail" }, { t: 0.55, k: "barn" }, { t: 0.68, k: "scallop" }, { t: 0.24, k: "barn" }];
  const weeds = [0.08, 0.3, 0.47, 0.62, 0.78];
  const pad = amp + thick * 0.5 + (decor ? thick * 0.22 : 2);
  return (
    <svg viewBox={`-6 ${f(-pad)} ${length + 12} ${f(pad * 2)}`} className={`tentacle ${className}`} style={style} preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id={`${uid}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1736" />
          <stop offset="0.35" stopColor="#0b0610" />
          <stop offset="0.75" stopColor="#040306" />
          <stop offset="1" stopColor="#1c1026" />
        </linearGradient>
        <linearGradient id={`${uid}u`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b1838" stopOpacity="0" />
          <stop offset="0.45" stopColor="#3d2450" />
          <stop offset="1" stopColor="#5a3a6c" />
        </linearGradient>
        <linearGradient id={`${uid}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}s`}>
          <stop offset="0" stopColor="#120a18" />
          <stop offset="0.6" stopColor="#3a2648" />
          <stop offset="1" stopColor="#6d4f80" />
        </radialGradient>
      </defs>
      <path d={d} fill={`url(#${uid}b)`} stroke="#4b2f5e" strokeWidth={1.6} strokeLinejoin="round" />
      <path d={belly} fill={`url(#${uid}u)`} />
      <path d={gloss} fill={`url(#${uid}g)`} />
      {suckers.map((p, i) => {
        const q = side(p, 0.58), r = Math.max(1.4, p.w * 0.3);
        return (
          <g key={`s${i}`}>
            <ellipse cx={q.x} cy={q.y} rx={r} ry={r * 0.8} fill={`url(#${uid}s)`} stroke="#7b5c8e" strokeWidth={0.6} transform={`rotate(${f(p.a)} ${f(q.x)} ${f(q.y)})`} />
            <circle cx={q.x} cy={q.y} r={r * 0.35} fill="#050307" />
          </g>
        );
      })}
      {decor && weeds.map((t, i) => {
        const p = at(t), q = side(p, -0.75), L = p.w * (2.4 + (i % 3) * 0.6), dir = i % 2 ? 1 : -1;
        const path = `M${f(q.x)} ${f(q.y)} q${f(dir * p.w * 0.6)} ${f(L * 0.3)} 0 ${f(L * 0.55)} t0 ${f(L * 0.45)}`;
        return (
          <g key={`w${i}`} className="algae" style={{ animationDelay: `${-i * 0.7}s` }}>
            <path d={path} fill="none" stroke="#10261a" strokeWidth={Math.max(2.4, p.w * 0.36)} strokeLinecap="round" />
            <path d={path} fill="none" stroke="#2f6a40" strokeWidth={Math.max(1.4, p.w * 0.22)} strokeLinecap="round" />
            <path d={path} fill="none" stroke="#8fd49c" strokeWidth={Math.max(0.5, p.w * 0.05)} strokeLinecap="round" strokeOpacity={0.6} />
          </g>
        );
      })}
      {/* brilho molhado */}
      <path d={`M${sheen.map((q) => `${f(q.x)} ${f(q.y)}`).join("L")}`} fill="none" stroke="#e8dcff" strokeOpacity={0.32} strokeWidth={Math.max(1, thick * 0.07)} strokeLinecap="round" strokeDasharray={`${f(length * 0.07)} ${f(length * 0.02)} ${f(length * 0.015)} ${f(length * 0.03)}`} />
      {pick(0.05, 0.85, 9).map((p, i) => {
        const q = side(p, -0.3 - (i % 3) * 0.12);
        return <ellipse key={`h${i}`} cx={q.x} cy={q.y} rx={Math.max(0.8, p.w * 0.16)} ry={Math.max(0.5, p.w * 0.08)} fill="#fff" fillOpacity={0.55} transform={`rotate(${f(p.a)} ${f(q.x)} ${f(q.y)})`} />;
      })}
      {decor && drips.map((p, i) => {
        const q = side(p, 0.95), L = p.w * (0.7 + (i % 3) * 0.35), r = Math.max(1, p.w * 0.18);
        return (
          <g key={`d${i}`} className="drip" style={{ animationDelay: `${-i * 0.9}s`, transformOrigin: `${f(q.x)}px ${f(q.y)}px` }}>
            <path d={`M${f(q.x - r)} ${f(q.y)} Q${f(q.x - r)} ${f(q.y + L * 0.7)} ${f(q.x)} ${f(q.y + L)} Q${f(q.x + r)} ${f(q.y + L * 0.7)} ${f(q.x + r)} ${f(q.y)} Z`} fill="#0d0814" stroke="#4b2f5e" strokeWidth={0.5} />
            <circle cx={q.x - r * 0.3} cy={q.y + L * 0.65} r={r * 0.3} fill="#fff" fillOpacity={0.5} />
          </g>
        );
      })}
      {decor && shells.map(({ t, k }, i) => {
        const p = at(t), q = side(p, -0.7), s = Math.max(4, p.w * (k === "barn" ? 0.8 : 1.25));
        return (
          <g key={`c${i}`} transform={`translate(${f(q.x)} ${f(q.y)}) rotate(${f(p.a + (i % 2 ? 18 : -14))})`}>
            {k === "scallop" ? <Scallop s={s} /> : k === "snail" ? <Snail s={s} /> : <Barnacles s={s} />}
          </g>
        );
      })}
    </svg>
  );
}
