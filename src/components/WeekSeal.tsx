import CrewPortrait from "@/components/CrewPortrait";
import { CREW, CREW_IDS } from "@/data/crew";

/** Selo de cera deixado por um tripulante quando a semana é fechada. */
export default function WeekSeal({ weekNumber, date }: { weekNumber: number; date: string }) {
  const id = CREW_IDS[weekNumber % CREW_IDS.length];
  const c = CREW[id];
  return (
    <li className="flex flex-col items-center text-center">
      <div className="rounded-full p-1.5" style={{ background: `radial-gradient(circle, ${c.color} 55%, #5a1b24 56%, #3b0f16 100%)` }}>
        <div className="overflow-hidden rounded-full border-2 border-[#0b0f17]">
          <CrewPortrait id={id} mood="done" size={76} />
        </div>
      </div>
      <p className="mt-2 font-extrabold">Semana {weekNumber}</p>
      <p className="text-sm text-muted-foreground">Selo de {c.name} · {date}</p>
    </li>
  );
}
