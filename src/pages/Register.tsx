import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { Anchor, Loader2, MailCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import OceanBackground from "@/components/OceanBackground";

// O Supabase responde em inglês; aqui viram frases que a pessoa entende
const ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: "E-mail ou senha incorretos.",
  email_not_confirmed: "Confirme seu e-mail antes de entrar. Veja também a caixa de spam.",
  user_already_exists: "Este e-mail já tem conta. Tente entrar.",
  email_exists: "Este e-mail já tem conta. Tente entrar.",
  weak_password: "Senha fraca. Use pelo menos 6 caracteres, misturando letras e números.",
  over_email_send_rate_limit: "Muitos e-mails enviados. Aguarde alguns minutos e tente de novo.",
  over_request_rate_limit: "Muitas tentativas. Aguarde um pouco e tente de novo.",
};

function errorMessage(err: unknown) {
  console.error("Erro de autenticação:", err);
  const code = (err as { code?: string } | null)?.code;
  return (code && ERROR_MESSAGES[code]) || "Algo deu errado. Verifique sua conexão e tente de novo.";
}

export default function Register() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [objectives, setObjectives] = useState("");
  const [loading, setLoading] = useState(false);
  const [awaitingEmail, setAwaitingEmail] = useState(false);
  const [isLogin, setIsLogin] = useState(true); // Default to login

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Login realizado com sucesso!");
        navigate("/dashboard");
      } else {
        if (!fullName.trim() || !objectives.trim()) {
          toast.error("Preencha todos os campos");
          setLoading(false);
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, objectives },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        // Sem sessão = o Supabase está esperando a confirmação do e-mail
        if (data.session) {
          toast.success("Conta criada!");
          navigate("/dashboard");
        } else {
          setPassword("");
          setAwaitingEmail(true);
        }
      }
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const resendEmail = async () => {
    setLoading(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) toast.error(errorMessage(error));
    else toast.success("E-mail reenviado!");
    setLoading(false);
  };

  if (awaitingEmail) {
    return (
      <div className="min-h-screen relative flex items-center justify-center">
        <OceanBackground />
        <div className="relative z-10 w-full max-w-md mx-4 bg-card/90 backdrop-blur-md rounded-2xl border border-border p-8 shadow-xl text-center space-y-4">
          <MailCheck className="h-12 w-12 text-primary mx-auto" />
          <h1 className="font-display text-3xl tracking-wider text-foreground">Confira seu e-mail</h1>
          <p className="text-muted-foreground">
            Enviamos um link para <strong className="text-foreground break-all">{email}</strong>.
            Clique nele para ativar sua conta e depois entre aqui.
          </p>
          <p className="text-sm text-muted-foreground">Não chegou? Olhe a caixa de spam ou reenvie.</p>
          <Button variant="outline" className="w-full" onClick={resendEmail} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Reenviar e-mail
          </Button>
          <Button className="w-full" onClick={() => { setAwaitingEmail(false); setIsLogin(true); }}>
            Já confirmei, quero entrar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center">
      <OceanBackground />
      <motion.div
        className="relative z-10 w-full max-w-md mx-4 bg-card/90 backdrop-blur-md rounded-2xl border border-border p-8 shadow-xl"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center gap-3 mb-6 justify-center">
          <Anchor className="h-7 w-7 text-primary" />
          <h1 className="font-display text-3xl tracking-wider text-foreground">
            Manual de Bordo — {isLogin ? "Entrar" : "Criar Conta"}
          </h1>
        </div>

        <p className="text-center text-muted-foreground mb-6">
          {isLogin ? "Entre na sua conta" : "Registre-se para começar sua jornada"}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email & Password always first */}
          <div>
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
            />
          </div>

          <div>
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
            />
          </div>

          {/* Signup fields appear below with animation */}
          <AnimatePresence>
            {!isLogin && (
              <motion.div
                className="space-y-4"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div>
                  <Label htmlFor="fullName">Nome Completo</Label>
                  <Input
                    id="fullName"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Seu nome completo"
                  />
                </div>

                <div>
                  <Label htmlFor="objectives">Seus Objetivos</Label>
                  <Textarea
                    id="objectives"
                    required
                    value={objectives}
                    onChange={(e) => setObjectives(e.target.value)}
                    placeholder="Descreva seus objetivos para que possamos criar uma lista de tarefas personalizada..."
                    className="min-h-[100px]"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLogin ? "Entrar" : "Registrar"}
          </Button>
        </form>

        {/* Toggle link */}
        <button
          type="button"
          onClick={() => setIsLogin(!isLogin)}
          className="mt-4 w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          {isLogin ? "Não tem conta? Registre-se" : "Já tem conta? Faça login"}
        </button>
      </motion.div>
    </div>
  );
}
