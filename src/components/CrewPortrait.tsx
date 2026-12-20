import { useId, useMemo } from "react";
import { CREW_ART } from "@/data/crewArt";
import type { CrewId } from "@/data/crew";
import { useCrewMood, type Mood } from "@/lib/crewMood";
import "@/styles/crew.css";

interface Props {
  id: CrewId;
  /** "idle" parado, "done" sorri, "week" sorri e faz a comemoração da semana */
  mood?: "idle" | "done" | "week";
  /** "avatar" recorta o rosto; "bust" mostra o retrato inteiro */
  crop?: "avatar" | "bust";
  size?: number;
  className?: string;
  label?: string;
  /** "cover" preenche o contêiner inteiro, cortando as sobras (como uma foto de fundo) */
  fit?: "cover";
  /** Força um humor; sem isso, o retrato segue o humor do mar (calmo, irritado, preocupado, fantasma) */
  feeling?: Mood;
}

const VIEWBOX = { avatar: "90 50 220 220", bust: "0 -44 400 444" };

export default function CrewPortrait({ id, mood = "idle", crop = "avatar", size = 56, className = "", label, fit, feeling }: Props) {
  const sea = useCrewMood(id);
  const feel = feeling ?? sea;
  // ids únicos: o mesmo retrato pode aparecer duas vezes na tela
  const uid = useId().replace(/:/g, "");
  const svg = useMemo(() => CREW_ART[id].split("__ID__").join(`${uid}-`), [id, uid]);
  const ratio = crop === "bust" ? 444 / 400 : 1;
  return (
    <div
      className={`crew relative ${mood === "idle" ? "" : mood === "done" ? "done" : "done week"} feel-${feel} ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <svg
        width={fit ? "100%" : size}
        height={fit ? "100%" : size * ratio}
        viewBox={VIEWBOX[crop]}
        preserveAspectRatio={fit ? "xMidYMid slice" : undefined}
        style={{ display: "block", overflow: "hidden" }}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      {feel === "worried" && (
        <>
          <span className="feel-omen" />
          <svg className="feel-sweat" viewBox="0 0 10 14"><path d="M5 0 Q10 8 5 13.5 Q0 8 5 0Z" fill="#9fd4ff" stroke="#24476a" strokeWidth={0.8} /><circle cx={3.6} cy={8.5} r={1.2} fill="#fff" fillOpacity={0.8} /></svg>
        </>
      )}
      {feel === "angry" && (
        <svg className="feel-vein" viewBox="0 0 20 20">
          <g fill="none" stroke="#ff3b3b" strokeWidth={2.6} strokeLinecap="round">
            <path d="M3 8 Q8 8 8 3" /><path d="M12 3 Q12 8 17 8" /><path d="M17 12 Q12 12 12 17" /><path d="M8 17 Q8 12 3 12" />
          </g>
        </svg>
      )}
      {feel === "ghost" && <span className="feel-haunt" />}
    </div>
  );
}
