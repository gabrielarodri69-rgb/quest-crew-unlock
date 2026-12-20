import { useRef } from "react";
import { Download, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import CrewPortrait from "@/components/CrewPortrait";

/** Retrato lendário da capitã: liberado ao fechar todas as tarefas do mês. */
export default function PremiumWallpaper({ unlocked }: { unlocked: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  const download = async () => {
    if (!ref.current) return;
    const { default: html2canvas } = await import("html2canvas");
    const canvas = await html2canvas(ref.current, { backgroundColor: "#0b0f17", scale: 3 });
    const a = document.createElement("a");
    a.download = "san-lendaria-manual-de-bordo.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  return (
    <section className="rounded-2xl border bg-card p-4" style={{ borderColor: unlocked ? "rgba(236,201,90,.5)" : undefined }}>
      <h3 className="text-lg font-extrabold">Retrato lendário</h3>
      <p className="mb-3 text-sm text-muted-foreground">Papel de parede da capitã San, liberado quando todas as tarefas do mês são cumpridas.</p>
      <div className="relative mx-auto max-w-[260px] overflow-hidden rounded-2xl">
        <div ref={ref} className={unlocked ? "" : "blur-md grayscale"}>
          <CrewPortrait id="san" mood={unlocked ? "week" : "idle"} crop="bust" size={260} label="San, versão lendária" />
        </div>
        {!unlocked && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/50 p-4 text-center">
            <Lock className="h-7 w-7 text-primary" aria-hidden />
            <p className="font-bold">Cumpra todas as tarefas do mês para libertar a capitã</p>
          </div>
        )}
      </div>
      {unlocked && (
        <Button onClick={download} className="mt-3 h-11 w-full"><Download className="mr-2 h-4 w-4" aria-hidden /> Baixar papel de parede</Button>
      )}
    </section>
  );
}
