import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Skull } from "lucide-react";
import { Tentacle } from "@/components/CurseMarks";
import { CURSE_NAMES, type MonthStat } from "@/hooks/useVoyage";

const COLORS = ["#ecc95a", "#b9a6d6", "#9b7fc4", "#ff6b6b"];

/** Os 12 meses do ano: cada um mostra o quanto foi cumprido e se o mar cobrou. */
export default function YearMap({ months, cursedMonths }: { months: MonthStat[]; cursedMonths: number }) {
  const now = new Date();
  return (
    <section className="rounded-2xl border border-border bg-card p-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-extrabold">Mapa do ano {now.getFullYear()}</h3>
        <p className="text-sm text-muted-foreground">
          {cursedMonths === 0 ? "Nenhum mês amaldiçoado. Ainda." : `${cursedMonths} ${cursedMonths > 1 ? "meses amaldiçoados" : "mês amaldiçoado"}. A partir de 3, o mar escurece o ano inteiro.`}
        </p>
      </div>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {months.map((m) => {
          const future = m.month > now.getMonth() + 1;
          const name = format(new Date(m.year, m.month - 1, 1), "MMM", { locale: ptBR });
          return (
            <li
              key={m.month}
              className={`relative overflow-hidden rounded-xl border p-3 ${m.month === now.getMonth() + 1 ? "border-primary" : "border-border"} ${future ? "opacity-40" : ""}`}
              style={{ background: m.level >= 2 ? "#170f1c" : undefined }}
            >
              <p className="text-sm font-extrabold uppercase text-muted-foreground">{name}</p>
              <p className="font-display text-2xl" style={{ color: COLORS[m.level] }}>{m.success === null ? "—" : `${m.success}%`}</p>
              <p className="text-xs text-muted-foreground">{m.elapsed ? CURSE_NAMES[m.level] : "Sem registro"}</p>
              {m.level >= 2 && <Tentacle className="pointer-events-none absolute -right-3 bottom-1 h-6 w-20 opacity-90" thick={24} amp={8} waves={1.4} length={200} decor={false} />}
              {m.level === 3 && <Skull className="absolute right-2 top-2 h-4 w-4 text-[#ff6b6b]" aria-label="Maldição" />}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
