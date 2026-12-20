import type { CurseLevel } from "@/hooks/useVoyage";
import { Tentacle } from "@/components/CurseMarks";

/**
 * A aura do mar cobrando: bordas escuras, névoa, tentáculos e olhos.
 * Fica por cima de tudo, mas não recebe cliques.
 */
export default function CurseOverlay({ level }: { level: CurseLevel }) {
  if (level === 0) return null;
  const dark = [0, 0.38, 0.58, 0.78][level];
  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-hidden>
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{ background: `radial-gradient(ellipse at center, transparent 45%, rgba(8,4,14,${dark}) 100%)` }}
      />
      <div className="curse-fog absolute inset-x-[-20%] bottom-0 h-40" style={{ opacity: 0.25 + level * 0.15 }} />
      {level >= 2 && (
        <>
          <div className="curse-sway absolute -bottom-6 -left-10 w-[34vw] max-w-[260px] origin-bottom-left" style={{ transform: "rotate(-62deg)" }}>
            <Tentacle length={300} thick={30} amp={14} waves={1.6} className="w-full" />
          </div>
          <div className="curse-sway-r absolute -bottom-6 -right-10 w-[30vw] max-w-[230px] origin-bottom-right" style={{ transform: "scaleX(-1) rotate(-58deg)" }}>
            <Tentacle length={300} thick={26} amp={12} waves={1.9} className="w-full" />
          </div>
        </>
      )}
      {level >= 3 && (
        <>
          <div className="curse-sway absolute -top-6 -right-12 w-[28vw] max-w-[220px] origin-top-right" style={{ transform: "scaleX(-1) rotate(48deg)" }}>
            <Tentacle length={300} thick={24} amp={12} waves={2.1} className="w-full" />
          </div>
          <div className="curse-eyes absolute bottom-24 left-1/2 flex -translate-x-1/2 gap-6">
            <span className="h-2 w-4 rounded-full bg-[#ff3b3b] shadow-[0_0_14px_4px_rgba(255,40,40,0.6)]" />
            <span className="h-2 w-4 rounded-full bg-[#ff3b3b] shadow-[0_0_14px_4px_rgba(255,40,40,0.6)]" />
          </div>
        </>
      )}
    </div>
  );
}
