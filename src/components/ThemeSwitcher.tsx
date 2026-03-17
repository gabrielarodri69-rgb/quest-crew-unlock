import { useState } from "react";
import { useTheme, ThemeConfig } from "@/hooks/useTheme";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Palette, Upload, Loader2, Check } from "lucide-react";
import { toast } from "sonner";

export default function ThemeSwitcher() {
  const { themeId, setThemeId, setCustomTheme, availableThemes } = useTheme();
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Por favor, envie uma imagem");
      return;
    }

    setUploading(true);
    try {
      // Convert to base64
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const { data, error } = await supabase.functions.invoke("analyze-theme", {
        body: { image: base64 },
      });

      if (error) throw error;
      if (!data?.theme) throw new Error("No theme returned");

      const customTheme: ThemeConfig = {
        id: "custom",
        name: "Personalizado",
        label: "🎨 Personalizado",
        colors: data.theme.colors,
        fonts: data.theme.fonts || { display: "'Bangers', cursive", body: "'Outfit', sans-serif" },
        icons: data.theme.icons || { tasks: "📋", achievements: "🏆", daily: "📅", weekly: "📆", ai: "🤖", complete: "✓", star: "⭐", welcome: "👋" },
        backgroundImage: base64,
      };

      setCustomTheme(customTheme);
      toast.success("Tema personalizado criado! 🎨");
    } catch (err: any) {
      toast.error(err.message || "Erro ao analisar imagem");
    } finally {
      setUploading(false);
    }
  };

  const presetThemes = availableThemes.filter(t => t.id !== "custom");
  const customExists = availableThemes.some(t => t.id === "custom");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" title="Trocar tema">
          <Palette className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-display">Escolher Tema</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          {/* Preset Themes */}
          {presetThemes.map((t) => (
            <button
              key={t.id}
              onClick={() => { setThemeId(t.id); setOpen(false); }}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                themeId === t.id ? "border-primary bg-primary/10" : "border-border hover:bg-accent"
              }`}
            >
              <div className="flex gap-1">
                {[t.colors.primary, t.colors.background, t.colors.foreground].map((c, i) => (
                  <div key={i} className="w-5 h-5 rounded-full border border-border" style={{ backgroundColor: `hsl(${c})` }} />
                ))}
              </div>
              <span className="flex-1 text-sm font-medium text-foreground">{t.label}</span>
              {themeId === t.id && <Check className="h-4 w-4 text-primary" />}
            </button>
          ))}

          {/* Custom Theme */}
          {customExists && (
            <button
              onClick={() => { setThemeId("custom"); setOpen(false); }}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                themeId === "custom" ? "border-primary bg-primary/10" : "border-border hover:bg-accent"
              }`}
            >
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-pink-400 to-purple-600 border border-border" />
              <span className="flex-1 text-sm font-medium text-foreground">🎨 Personalizado</span>
              {themeId === "custom" && <Check className="h-4 w-4 text-primary" />}
            </button>
          )}

          {/* Upload Image */}
          <div className="pt-2 border-t border-border">
            <Label className="text-xs text-muted-foreground mb-2 block">
              Envie uma imagem para gerar um tema personalizado com IA
            </Label>
            <label className="flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-dashed border-border hover:border-primary/50 cursor-pointer transition-all">
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm text-muted-foreground">Analisando imagem...</span>
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Enviar imagem para gerar tema</span>
                </>
              )}
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
            </label>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
