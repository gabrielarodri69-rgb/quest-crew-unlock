import { useId, useMemo } from "react";
import { CREW_ART } from "@/data/crewArt";
import type { CrewId } from "@/data/crew";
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
}

const VIEWBOX = { avatar: "90 50 220 220", bust: "0 -44 400 444" };

export default function CrewPortrait({ id, mood = "idle", crop = "avatar", size = 56, className = "", label, fit }: Props) {
  // ids únicos: o mesmo retrato pode aparecer duas vezes na tela
  const uid = useId().replace(/:/g, "");
  const svg = useMemo(() => CREW_ART[id].split("__ID__").join(`${uid}-`), [id, uid]);
  const ratio = crop === "bust" ? 444 / 400 : 1;
  return (
    <div
      className={`crew ${mood === "idle" ? "" : mood === "done" ? "done" : "done week"} ${className}`}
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
    </div>
  );
}
