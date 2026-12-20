import CrewPortrait from "@/components/CrewPortrait";
import { CREW, type CrewId } from "@/data/crew";

/**
 * Avatar salvo no perfil:
 *  - "crew:kai" ou "crew:kai:lenda" → retrato da tripulação (lenda = versão premium, em comemoração)
 *  - URL de foto enviada pela pessoa → a foto
 *  - qualquer outra coisa (ex.: personagens antigos) → San
 */
export function parseAvatar(url?: string | null): { crew: CrewId; legend: boolean } | { photo: string } {
  if (url?.startsWith("crew:")) {
    const [, id, extra] = url.split(":");
    if (id in CREW) return { crew: id as CrewId, legend: extra === "lenda" };
  }
  if (url && /^https?:\/\//.test(url) && url.includes("/avatars/")) return { photo: url };
  return { crew: "san", legend: false };
}

export default function ProfileAvatar({ url, size = 48, className = "" }: { url?: string | null; size?: number; className?: string }) {
  const a = parseAvatar(url);
  if ("photo" in a) {
    return <img src={a.photo} alt="" width={size} height={size} className={`shrink-0 rounded-full object-cover ${className}`} style={{ width: size, height: size }} />;
  }
  return (
    <div className={`shrink-0 overflow-hidden rounded-full border-2 ${className}`} style={{ borderColor: CREW[a.crew].color, width: size + 4, height: size + 4 }}>
      <CrewPortrait id={a.crew} mood={a.legend ? "week" : "idle"} size={size} />
    </div>
  );
}
