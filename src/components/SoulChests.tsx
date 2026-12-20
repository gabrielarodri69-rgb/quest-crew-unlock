import CrewPortrait from "@/components/CrewPortrait";
import { CREW, SOUL_CHESTS } from "@/data/crew";
import { useCrewState } from "@/lib/crewMood";
import GrinningSkeletons from "@/components/GrinningSkeletons";

function Chest({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 60 56" className={`w-full ${open ? "" : "chest-closed"}`} aria-hidden>
      {open ? (
        <>
          <ellipse cx={30} cy={22} rx={24} ry={14} fill="#ecc95a" fillOpacity={0.25} />
          <path d="M8 16 L14 2 L46 2 L52 16Z" fill="#5a3418" stroke="#1d0f06" strokeWidth={1.2} />
          <path d="M8 24 L52 24 L52 52 L8 52Z" fill="#6b3f1e" stroke="#1d0f06" strokeWidth={1.2} />
          <path d="M10 24 Q30 14 50 24" fill="#ffe08a" stroke="#c89a2a" strokeWidth={1} />
          {[16, 30, 44].map((x) => <circle key={x} cx={x} cy={21} r={2.4} fill="#ffd84a" stroke="#a87a1a" strokeWidth={0.6} />)}
        </>
      ) : (
        <>
          <path className="chest-wisp" d="M30 18 Q24 10 30 4 Q36 -2 30 -8" fill="none" stroke="#8ff0e6" strokeOpacity={0.6} strokeWidth={2} strokeLinecap="round" />
          <path d="M8 26 Q8 12 30 12 Q52 12 52 26Z" fill="#4a2c14" stroke="#120904" strokeWidth={1.2} />
          <path d="M8 26 L52 26 L52 52 L8 52Z" fill="#3e240f" stroke="#120904" strokeWidth={1.2} />
        </>
      )}
      {[14, 46].map((x) => <rect key={x} x={x - 2.5} y={open ? 24 : 13} width={5} height={open ? 28 : 39} fill="#3a3f48" stroke="#111" strokeWidth={0.6} />)}
      <rect x={8} y={36} width={44} height={4} fill="#3a3f48" stroke="#111" strokeWidth={0.6} />
      <rect x={25} y={open ? 28 : 22} width={10} height={11} rx={2} fill="#1d2026" stroke="#000" strokeWidth={0.6} />
      <path d={`M30 ${open ? 31 : 25} a2 2 0 1 1 0.1 0 l1.5 5 h-3.2z`} fill={open ? "#ecc95a" : "#8ff0e6"} className={open ? "" : "chest-lock"} />
    </svg>
  );
}

/** Os 7 baús de almas: um dia perfeito abre um baú; 7 seguidos quebram a maldição */
export default function SoulChests() {
  const { mood, chests } = useCrewState();
  if (mood !== "ghost") return null;
  const next = SOUL_CHESTS[chests];
  return (
    <section className="relative mt-6 rounded-2xl border border-[#2f5550] bg-[#0f1a1c] p-4" aria-labelledby="baus">
      <GrinningSkeletons flip />
      <h2 id="baus" className="font-display text-3xl leading-tight text-[#8ff0e6]">Baús de almas</h2>
      <p className="mt-1 text-muted-foreground">
        A tripulação está presa no fundo do mar. Cada dia com tudo concluído abre um baú e devolve almas ao barco.
        Sete dias perfeitos seguidos quebram a maldição. Um dia falho, e os baús afundam de novo.
      </p>
      <ol className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-3">
        {SOUL_CHESTS.map((ids, i) => {
          const open = i < chests;
          return (
            <li key={i} className="flex min-w-0 flex-col items-center gap-1 text-center">
              <span className="sr-only">Baú {i + 1}: {ids.map((id) => CREW[id].name).join(" e ")}, {open ? "aberto" : "fechado"}.</span>
              <Chest open={open} />
              <div className="flex -space-x-2" aria-hidden>
                {ids.map((id) => (
                  <span key={id} className="overflow-hidden rounded-full border" style={{ borderColor: open ? CREW[id].color : "#2f5550" }}>
                    <CrewPortrait id={id} size={22} feeling={open ? "calm" : "ghost"} />
                  </span>
                ))}
              </div>
              <span className="text-[10px] font-extrabold uppercase text-muted-foreground sm:text-xs" aria-hidden>Dia {i + 1}</span>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 font-bold text-[#8ff0e6]" aria-live="polite">
        {chests} de 7 dias perfeitos.{" "}
        {next && `Feche tudo ${chests === 0 ? "hoje" : "de novo"} para libertar ${next.map((id) => CREW[id].name).join(" e ")}.`}
      </p>
    </section>
  );
}
