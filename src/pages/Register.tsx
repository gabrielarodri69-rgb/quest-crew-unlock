import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { Anchor, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import OceanBackground from "@/components/OceanBackground";

export default function Register() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [objectives, setObjectives] = useState("");
  const [loading, setLoading] = useState(false);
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
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, objectives },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        toast.success("Registro realizado! Verifique seu e-mail para confirmar.");
        navigate("/dashboard");
      }
    } catch (err: any) {
      toast.error(err.message || "Erro ao processar");
    } finally {
      setLoading(false);
    }
  };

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
