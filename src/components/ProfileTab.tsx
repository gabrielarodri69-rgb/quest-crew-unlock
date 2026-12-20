import { useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { Camera, User, Mail, Lock, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

import CrewPortrait from "@/components/CrewPortrait";
import ProfileAvatar, { parseAvatar } from "@/components/ProfileAvatar";
import { CREW, CREW_IDS } from "@/data/crew";

interface ProfileTabProps {
  profile: { full_name: string; objectives: string; avatar_url?: string | null; avatar_type?: string | null };
  isPremium: boolean;
  onProfileUpdate: () => void;
}

export default function ProfileTab({ profile, isPremium, onProfileUpdate }: ProfileTabProps) {
  const [newName, setNewName] = useState(profile.full_name);
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [savingAvatar, setSavingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const current = parseAvatar(profile.avatar_url);

  const handleSaveName = async () => {
    if (!newName.trim()) return;
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSaving(false); return; }
    const { error } = await supabase.from("profiles").update({ full_name: newName }).eq("user_id", user.id);
    if (error) toast.error(error.message);
    else { toast.success("Nome atualizado!"); onProfileUpdate(); }
    setSaving(false);
  };

  const handleChangeEmail = async () => {
    if (!newEmail.trim()) return;
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ email: newEmail });
    if (error) toast.error(error.message);
    else { toast.success("Verifique seu novo e-mail para confirmar a alteração!"); setNewEmail(""); }
    setSaving(false);
  };

  const handleChangePassword = async () => {
    if (newPassword.length < 6) { toast.error("Senha deve ter no mínimo 6 caracteres"); return; }
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) toast.error(error.message);
    else { toast.success("Senha alterada com sucesso!"); setNewPassword(""); }
    setSaving(false);
  };

  const selectCharacterAvatar = async (value: string) => {
    setSavingAvatar(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSavingAvatar(false); return; }
    const { error } = await supabase.from("profiles").update({ 
      avatar_url: value,
      avatar_type: "crew"
    }).eq("user_id", user.id);
    if (error) toast.error(error.message);
    else { toast.success("Tripulante de capa atualizado."); onProfileUpdate(); }
    setSavingAvatar(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSavingAvatar(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSavingAvatar(false); return; }
    
    const filePath = `${user.id}/avatar.${file.name.split('.').pop()}`;
    const { error: uploadError } = await supabase.storage.from("avatars").upload(filePath, file, { upsert: true });
    if (uploadError) { toast.error(uploadError.message); setSavingAvatar(false); return; }
    
    const { data: { publicUrl } } = supabase.storage.from("avatars").getPublicUrl(filePath);
    const { error } = await supabase.from("profiles").update({ 
      avatar_url: publicUrl, 
      avatar_type: "custom" 
    }).eq("user_id", user.id);
    if (error) toast.error(error.message);
    else { toast.success("Foto de perfil atualizada!"); onProfileUpdate(); }
    setSavingAvatar(false);
  };

  return (
    <div className="grid gap-4">
      {/* Avatar atual */}
      <section className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:text-left">
        <div className="relative">
          <ProfileAvatar url={profile.avatar_url} size={112} />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Enviar foto própria"
            className="absolute bottom-0 right-0 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg"
          >
            <Camera className="h-5 w-5" aria-hidden />
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
        </div>
        <div className="text-center sm:text-left">
          <p className="font-display text-4xl leading-none">{profile.full_name}</p>
          <p className="mt-1 text-muted-foreground">
            {"crew" in current ? `Tripulante de capa: ${CREW[current.crew].name}${current.legend ? " (lendário)" : ""}` : "Foto própria"}
          </p>
          {savingAvatar && <Loader2 className="mt-2 h-4 w-4 animate-spin text-primary" aria-label="Salvando" />}
        </div>
      </section>

      {/* Tripulação */}
      <section className="rounded-2xl border border-border bg-card p-4">
        <h3 className="mb-3 text-lg font-extrabold">Escolha seu tripulante de capa</h3>
        <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-11">
          {CREW_IDS.map((id) => {
            const on = "crew" in current && current.crew === id && !current.legend;
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => selectCharacterAvatar(`crew:${id}`)}
                  aria-pressed={on}
                  className={`flex w-full flex-col items-center gap-1 rounded-xl p-2 font-bold transition-colors ${on ? "bg-accent" : "hover:bg-accent"}`}
                >
                  <span className="overflow-hidden rounded-full border-2" style={{ borderColor: CREW[id].color }}>
                    <CrewPortrait id={id} size={52} />
                  </span>
                  <span className="text-sm">{CREW[id].name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Versões lendárias */}
      <section className="rounded-2xl border bg-card p-4" style={{ borderColor: isPremium ? "rgba(236,201,90,.5)" : undefined }}>
        <h3 className="text-lg font-extrabold" style={{ color: isPremium ? "#ecc95a" : undefined }}>Retratos lendários</h3>
        <p className="mb-3 text-sm text-muted-foreground">
          {isPremium ? "Mês inteiro cumprido. A tripulação comemora no seu perfil." : "Liberados quando você cumpre todas as tarefas do mês."}
        </p>
        <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-11">
          {CREW_IDS.map((id) => (
            <li key={id}>
              <button
                type="button"
                disabled={!isPremium}
                onClick={() => selectCharacterAvatar(`crew:${id}:lenda`)}
                aria-label={`${CREW[id].name} lendário${isPremium ? "" : ", bloqueado"}`}
                className="flex w-full flex-col items-center gap-1 rounded-xl p-2 font-bold enabled:hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span className={`overflow-hidden rounded-full border-2 border-primary ${isPremium ? "" : "grayscale"}`}>
                  <CrewPortrait id={id} mood={isPremium ? "week" : "idle"} size={52} />
                </span>
                <span className="text-sm">{isPremium ? CREW[id].name : "🔒"}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* Change Name */}
      <motion.div
        className="bg-card/80 backdrop-blur-sm rounded-2xl border border-border p-4 space-y-3"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-primary" />
          <p className="font-display text-sm tracking-wide text-foreground">Alterar Nome</p>
        </div>
        <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Novo nome" />
        <Button size="sm" onClick={handleSaveName} disabled={saving || !newName.trim()}>
          {saving ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Check className="h-3 w-3 mr-1" />}
          Salvar
        </Button>
      </motion.div>

      {/* Change Email */}
      <motion.div
        className="bg-card/80 backdrop-blur-sm rounded-2xl border border-border p-4 space-y-3"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
      >
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-primary" />
          <p className="font-display text-sm tracking-wide text-foreground">Alterar E-mail</p>
        </div>
        <Input type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="Novo e-mail" />
        <Button size="sm" onClick={handleChangeEmail} disabled={saving || !newEmail.trim()}>
          {saving ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Check className="h-3 w-3 mr-1" />}
          Enviar confirmação
        </Button>
        <p className="text-[10px] text-muted-foreground">Um e-mail de confirmação será enviado ao novo endereço</p>
      </motion.div>

      {/* Change Password */}
      <motion.div
        className="bg-card/80 backdrop-blur-sm rounded-2xl border border-border p-4 space-y-3"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-primary" />
          <p className="font-display text-sm tracking-wide text-foreground">Alterar Senha</p>
        </div>
        <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Nova senha (mínimo 6 caracteres)" />
        <Button size="sm" onClick={handleChangePassword} disabled={saving || newPassword.length < 6}>
          {saving ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Check className="h-3 w-3 mr-1" />}
          Alterar senha
        </Button>
      </motion.div>
    </div>
  );
}
