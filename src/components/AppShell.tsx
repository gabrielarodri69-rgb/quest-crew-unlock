import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Award, Bell, CalendarDays, CalendarRange, ListChecks, LogOut, NotebookPen, UserRound, Volume2, VolumeX } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAmbientSound } from "@/hooks/useSoundEffects";
import { useNotifications } from "@/hooks/useNotifications";
import { setOceanCurse } from "@/lib/sound";
import CurseOverlay from "@/components/CurseOverlay";
import GoldCoins from "@/components/GoldCoins";
import type { CurseLevel } from "@/hooks/useVoyage";
import { CALM, CrewMoodContext, type CrewState } from "@/lib/crewMood";

export const NAV = [
  { to: "/quests", label: "Quests", icon: ListChecks },
  { to: "/dashboard?aba=semana", label: "Semana", icon: CalendarRange },
  { to: "/dashboard?aba=calendario", label: "Calendário", icon: CalendarDays },
  { to: "/dashboard?aba=diario", label: "Diário", icon: NotebookPen },
  { to: "/dashboard?aba=selos", label: "Selos", icon: Award },
  { to: "/dashboard?aba=perfil", label: "Perfil", icon: UserRound },
] as const;

function useActive() {
  const { pathname, search } = useLocation();
  const aba = new URLSearchParams(search).get("aba") ?? "semana";
  return (to: string) => (to.startsWith("/quests") ? pathname === "/quests" : pathname === "/dashboard" && to.endsWith(`=${aba}`));
}

function Controls({ vertical = false }: { vertical?: boolean }) {
  const navigate = useNavigate();
  const { on, toggle } = useAmbientSound();
  const { requestPermission } = useNotifications();
  const btn = "flex h-11 items-center gap-3 rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-foreground";
  const cls = vertical ? `${btn} w-full px-3` : `${btn} w-11 justify-center`;
  return (
    <div className={vertical ? "flex flex-col gap-1" : "flex items-center gap-1"}>
      <button type="button" className={cls} onClick={toggle} aria-pressed={on} aria-label={on ? "Desligar som do mar" : "Ligar som do mar"}>
        {on ? <Volume2 className="h-5 w-5" aria-hidden /> : <VolumeX className="h-5 w-5" aria-hidden />}
        {vertical && <span>{on ? "Som do mar ligado" : "Som desligado"}</span>}
      </button>
      <button
        type="button"
        className={cls}
        aria-label="Ativar lembretes de tarefas"
        onClick={() => requestPermission().then((ok) => (ok ? toast.success("Lembretes ativados.") : toast.error("O navegador bloqueou os lembretes.")))}
      >
        <Bell className="h-5 w-5" aria-hidden />
        {vertical && <span>Lembretes</span>}
      </button>
      <button
        type="button"
        className={cls}
        aria-label="Sair da conta"
        onClick={async () => {
          await supabase.auth.signOut();
          navigate("/");
        }}
      >
        <LogOut className="h-5 w-5" aria-hidden />
        {vertical && <span>Sair</span>}
      </button>
    </div>
  );
}

/** Moldura das telas logadas: menu lateral no computador, menu inferior no celular. */
export default function AppShell({ children, curse = 0, crew = CALM }: { children: React.ReactNode; curse?: CurseLevel; crew?: CrewState }) {
  const isActive = useActive();

  useEffect(() => {
    setOceanCurse(curse);
  }, [curse]);

  return (
    <CrewMoodContext.Provider value={crew}>
    <div className="min-h-screen bg-background text-foreground">
      <GoldCoins />
      <CurseOverlay level={curse} />

      {/* Computador: menu lateral */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-border bg-sidebar px-4 py-6 md:flex">
        <Link to="/quests" className="mb-8 px-2 font-display text-3xl leading-none text-foreground">Manual de Bordo</Link>
        <nav aria-label="Principal" className="flex flex-1 flex-col gap-1">
          {NAV.map(({ to, label, icon: Icon }) => {
            const on = isActive(to);
            return (
              <Link
                key={to}
                to={to}
                aria-current={on ? "page" : undefined}
                className={`flex h-11 items-center gap-3 rounded-xl px-3 font-bold transition-colors ${on ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}
              >
                <Icon className="h-5 w-5" aria-hidden /> {label}
              </Link>
            );
          })}
        </nav>
        <Controls vertical />
      </aside>

      {/* Celular: barra de cima */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur md:hidden">
        <Link to="/quests" className="font-display text-2xl leading-none">Manual de Bordo</Link>
        <Controls />
      </header>

      <main className="relative z-10 overflow-x-clip px-4 pb-28 pt-5 md:ml-60 md:px-10 md:pb-12 md:pt-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>

      {/* Celular: menu de baixo */}
      <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-border bg-sidebar pb-[env(safe-area-inset-bottom)] md:hidden">
        {NAV.map(({ to, label, icon: Icon }) => {
          const on = isActive(to);
          return (
            <Link
              key={to}
              to={to}
              aria-current={on ? "page" : undefined}
              className={`flex min-h-[58px] flex-col items-center justify-center gap-1 text-[11px] font-extrabold ${on ? "text-primary" : "text-muted-foreground"}`}
            >
              <Icon className="h-5 w-5" aria-hidden />
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
    </CrewMoodContext.Provider>
  );
}
