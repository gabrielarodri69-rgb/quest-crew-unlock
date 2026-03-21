import { useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { Camera, User, Mail, Lock, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";

// One Piece character avatars
import luffy from "@/assets/luffy.png";
import zoro from "@/assets/zoro.png";
import nami from "@/assets/nami.png";
import sanji from "@/assets/sanji.png";
import robin from "@/assets/robin.png";
import chopper from "@/assets/chopper.png";
import franky from "@/assets/franky.png";
import brook from "@/assets/brook.png";
import jinbe from "@/assets/jinbe.png";
import usopp from "@/assets/usopp.png";
import luffyGear5 from "@/assets/luffy-gear5.jpg";
import namiPremium from "@/assets/nami-premium.jpg";

const CHARACTER_AVATARS = [
  { name: "Luffy", src: luffy },
  { name: "Zoro", src: zoro },
  { name: "Nami", src: nami },
  { name: "Sanji", src: sanji },
  { name: "Robin", src: robin },
  { name: "Chopper", src: chopper },
  { name: "Franky", src: franky },
  { name: "Brook", src: brook },
  { name: "Jinbe", src: jinbe },
  { name: "Usopp", src: usopp },
];

const PREMIUM_AVATARS = [
  { name: "Luffy Gear 5", src: luffyGear5 },
  { name: "Nami Premium", src: namiPremium },
];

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

  const currentAvatar = profile.avatar_url || luffy;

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

  const selectCharacterAvatar = async (avatarSrc: string) => {
    setSavingAvatar(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSavingAvatar(false); return; }
    const { error } = await supabase.from("profiles").update({ 
      avatar_url: avatarSrc, 
      avatar_type: "character" 
    }).eq("user_id", user.id);
    if (error) toast.error(error.message);
    else { toast.success("Avatar atualizado! 🏴‍☠️"); onProfileUpdate(); }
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
    <div className="space-y-6">
      {/* Current Avatar */}
      <motion.div
        className="bg-card/80 backdrop-blur-sm rounded-2xl border border-border p-6 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="relative inline-block">
          <Avatar className="h-24 w-24 ring-4 ring-primary/30 mx-auto">
            <AvatarImage src={currentAvatar} alt="Profile" />
            <AvatarFallback className="text-2xl">{profile.full_name?.[0] || "?"}</AvatarFallback>
          </Avatar>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-0 right-0 p-2 rounded-full bg-primary text-primary-foreground shadow-lg hover:scale-110 transition-transform"
          >
            <Camera className="h-4 w-4" />
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
        </div>
        <p className="font-display text-xl tracking-wide text-foreground mt-3">{profile.full_name}</p>
        {savingAvatar && <Loader2 className="h-4 w-4 animate-spin mx-auto mt-2 text-primary" />}
      </motion.div>

      {/* Character Avatars */}
      <motion.div
        className="bg-card/80 backdrop-blur-sm rounded-2xl border border-border p-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <p className="font-display text-sm tracking-wide text-foreground mb-3">🏴‍☠️ Ícones de Tripulação</p>
        <div className="grid grid-cols-5 gap-3">
          {CHARACTER_AVATARS.map((c) => (
            <button
              key={c.name}
              onClick={() => selectCharacterAvatar(c.src)}
              className="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-accent transition-colors"
            >
              <Avatar className="h-12 w-12 ring-2 ring-border hover:ring-primary transition-all">
                <AvatarImage src={c.src} alt={c.name} />
                <AvatarFallback>{c.name[0]}</AvatarFallback>
              </Avatar>
              <span className="text-[10px] text-muted-foreground">{c.name}</span>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Premium Avatars */}
      <motion.div
        className="bg-card/80 backdrop-blur-sm rounded-2xl border border-border p-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        style={isPremium ? { borderColor: "rgba(255,215,0,0.4)", boxShadow: "0 0 20px rgba(255,215,0,0.1)" } : {}}
      >
        <p className="font-display text-sm tracking-wide mb-3" style={{ color: isPremium ? "#FFD700" : undefined }}>
          👑 Ícones Premium {!isPremium && <span className="text-xs text-muted-foreground">(complete todas as tarefas do mês)</span>}
        </p>
        <div className="grid grid-cols-2 gap-3">
          {PREMIUM_AVATARS.map((c) => (
            <button
              key={c.name}
              onClick={() => isPremium && selectCharacterAvatar(c.src)}
              disabled={!isPremium}
              className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-colors ${isPremium ? "hover:bg-accent cursor-pointer" : "opacity-50 cursor-not-allowed"}`}
            >
              <Avatar className="h-16 w-16 ring-2" style={{ ["--tw-ring-color" as string]: isPremium ? "#FFD700" : undefined }}>
                <AvatarImage src={c.src} alt={c.name} className={!isPremium ? "grayscale" : ""} />
                <AvatarFallback>{c.name[0]}</AvatarFallback>
              </Avatar>
              <span className="text-xs text-muted-foreground">{c.name}</span>
              {!isPremium && <span className="text-[10px]">🔒</span>}
            </button>
          ))}
        </div>
      </motion.div>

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
