import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import CrewPortrait from "@/components/CrewPortrait";
import PirateCoin from "@/components/PirateCoin";
import { CREW, CREW_IDS } from "@/data/crew";

const FEATURES = [
  ["Quests diárias", "Onze tripulantes, cada um cobrando um hábito do seu dia."],
  ["Rota com IA", "A Zefa traça a semana a partir dos seus objetivos."],
  ["O mar cobra", "Dia perdido vira um X de ossos. Semana perdida, um tentáculo."],
] as const;

export default function Landing() {
  return (
    <div className="min-h-screen overflow-hidden bg-background text-foreground">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <span className="font-display text-3xl">Manual de Bordo</span>
        <Link to="/register" className="flex h-11 items-center rounded-xl px-4 font-bold text-primary hover:bg-accent">Entrar</Link>
      </header>

      <main className="mx-auto grid max-w-6xl items-center gap-8 px-5 pb-16 md:grid-cols-[1.1fr_1fr] md:pt-6">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="order-2 md:order-1">
          <p className="font-bold uppercase tracking-widest text-primary">Diário de bordo para os seus hábitos</p>
          <h1 className="mt-3 font-display text-5xl leading-[1.02] sm:text-6xl lg:text-7xl">
            Eles não navegam por diversão.
          </h1>
          <p className="mt-4 max-w-xl text-xl text-muted-foreground">
            Navegam para que o mar lembre o seu lugar, e o que acontece quando ele esquece.
            Cumpra suas quests, feche a semana e não deixe o mar cobrar os dias que ficaram para trás.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link to="/register" className="flex h-14 items-center gap-3 rounded-2xl bg-primary px-7 text-lg font-extrabold text-primary-foreground shadow-[0_0_40px_-8px_rgba(236,201,90,.6)] transition-transform hover:scale-[1.03]">
              <PirateCoin size={28} /> Embarcar
            </Link>
            <span className="text-muted-foreground">Grátis. Leva um minuto.</span>
          </div>
          <ul className="mt-10 grid gap-3 sm:grid-cols-3">
            {FEATURES.map(([t, d]) => (
              <li key={t} className="rounded-2xl border border-border bg-card p-4">
                <p className="font-extrabold">{t}</p>
                <p className="mt-1 text-sm text-muted-foreground">{d}</p>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9 }} className="order-1 mx-auto w-full max-w-[420px] md:order-2">
          <div className="overflow-hidden rounded-[32px] border border-border shadow-2xl">
            <CrewPortrait id="san" crop="bust" size={420} className="[&>svg]:h-auto [&>svg]:w-full" label="San, a capitã, sob a lua" />
          </div>
          <p className="mt-3 text-center italic text-muted-foreground">San, a capitã. Doze voltaram no barco dela. A vila jura que eram treze.</p>
        </motion.div>
      </main>

      <section className="border-t border-border bg-sidebar py-10" aria-labelledby="tripulacao">
        <div className="mx-auto max-w-6xl px-5">
          <h2 id="tripulacao" className="font-display text-4xl">A tripulação</h2>
          <ul className="mt-5 grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-11">
            {CREW_IDS.map((id) => (
              <li key={id} className="flex flex-col items-center gap-1 text-center">
                <span className="overflow-hidden rounded-full border-2" style={{ borderColor: CREW[id].color }}>
                  <CrewPortrait id={id} size={64} />
                </span>
                <span className="font-bold">{CREW[id].name}</span>
                <span className="text-xs text-muted-foreground">{CREW[id].role}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
