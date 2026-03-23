import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { ScrollText, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface LogEntry {
  id: string;
  user_name: string;
  action_type: string;
  message: string;
  created_at: string;
}

export default function ActivityLogTab() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("activity_log")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(100);
      if (data) setLogs(data as LogEntry[]);
      setLoading(false);
    };
    fetchLogs();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <ScrollText className="h-5 w-5 text-primary" />
        <p className="font-display text-lg tracking-wide text-foreground">📜 Manual de Bordo</p>
      </div>

      {logs.length === 0 ? (
        <div className="bg-card/80 backdrop-blur-sm rounded-xl border border-border p-6 text-center">
          <p className="text-sm text-muted-foreground">Nenhum registro no diário de bordo ainda.</p>
          <p className="text-xs text-muted-foreground mt-1">Complete quests e tarefas para ver seu histórico aqui!</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1" style={{ scrollbarWidth: "thin" }}>
          {logs.map((log, i) => (
            <motion.div
              key={log.id}
              className="bg-card/80 backdrop-blur-sm rounded-xl border border-border p-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03, duration: 0.3 }}
            >
              <div className="flex items-start gap-3">
                <div className="text-lg flex-shrink-0 mt-0.5">
                  {log.action_type === "quest_completed" ? "⚔️" : log.action_type === "task_completed" ? "✅" : "📝"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground">
                    <span className="font-display" style={{ color: "#FFD700" }}>{log.user_name}</span>
                    {" — "}
                    {log.message}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {format(new Date(log.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
