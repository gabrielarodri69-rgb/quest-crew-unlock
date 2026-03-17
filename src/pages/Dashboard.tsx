import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { Anchor, Plus, LogOut, Trophy, ChevronLeft, ChevronRight, Loader2, Bell, BellOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import OceanBackground from "@/components/OceanBackground";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import { useTheme } from "@/hooks/useTheme";
import { useNotifications } from "@/hooks/useNotifications";
import { format, startOfWeek, endOfWeek, addWeeks, eachDayOfInterval, isSameDay, getWeek, getYear } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Task {
  id: string;
  title: string;
  description: string | null;
  scheduled_date: string;
  scheduled_time: string | null;
  is_completed: boolean;
  completed_at: string | null;
  is_ai_generated: boolean;
  week_number: number;
  year: number;
}

interface Achievement {
  id: string;
  title: string;
  description: string | null;
  achievement_date: string;
  achievement_type: string;
  week_number: number;
  month: number;
  year: number;
}

interface Profile {
  full_name: string;
  objectives: string;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { requestPermission, scheduleReminders, permission } = useNotifications();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [currentWeekStart, setCurrentWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [loading, setLoading] = useState(true);
  const [generatingTasks, setGeneratingTasks] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newDate, setNewDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [newTime, setNewTime] = useState("09:00");
  const [achievementTitle, setAchievementTitle] = useState("");
  const [achievementDialogOpen, setAchievementDialogOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState<"tasks" | "achievements">("tasks");
  const [notifEnabled, setNotifEnabled] = useState(permission === "granted");

  const weekEnd = endOfWeek(currentWeekStart, { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({ start: currentWeekStart, end: weekEnd });
  const weekNumber = getWeek(currentWeekStart, { weekStartsOn: 1 });
  const year = getYear(currentWeekStart);

  const fetchData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { navigate("/register"); return; }

    const [profileRes, tasksRes, achievementsRes] = await Promise.all([
      supabase.from("profiles").select("full_name, objectives").eq("user_id", user.id).single(),
      supabase.from("tasks").select("*").eq("user_id", user.id).gte("scheduled_date", format(currentWeekStart, "yyyy-MM-dd")).lte("scheduled_date", format(weekEnd, "yyyy-MM-dd")).order("scheduled_date").order("scheduled_time"),
      supabase.from("achievements").select("*").eq("user_id", user.id).eq("month", new Date().getMonth() + 1).eq("year", new Date().getFullYear()).order("achievement_date", { ascending: false }),
    ]);

    if (profileRes.data) setProfile(profileRes.data);
    if (tasksRes.data) setTasks(tasksRes.data);
    if (achievementsRes.data) setAchievements(achievementsRes.data);
    setLoading(false);
  }, [currentWeekStart, navigate]);

  // Schedule notifications when tasks change
  useEffect(() => {
    if (notifEnabled) {
      const todayTasks = tasks.filter(t => !t.is_completed && t.scheduled_time);
      scheduleReminders(todayTasks);
    }
  }, [tasks, notifEnabled, scheduleReminders]);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) navigate("/register");
    });
    fetchData();
    return () => subscription.unsubscribe();
  }, [fetchData, navigate]);

  const toggleNotifications = async () => {
    if (notifEnabled) {
      setNotifEnabled(false);
      toast.info("Notificações desativadas");
    } else {
      const result = await requestPermission();
      if (result === "granted") {
        setNotifEnabled(true);
        toast.success("Notificações ativadas! 🔔");
      } else if (result === "denied") {
        toast.error("Permissão de notificação negada pelo navegador");
      } else if (result === "unsupported") {
        toast.error("Seu navegador não suporta notificações");
      }
    }
  };


  const generateAITasks = async () => {
    if (!profile) return;
    setGeneratingTasks(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-tasks", {
        body: { objectives: profile.objectives, fullName: profile.full_name },
      });
      if (error) throw error;

      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !data?.tasks?.length) throw new Error("No tasks generated");

      const today = new Date();
      const tasksToInsert = data.tasks.map((t: any) => {
        const date = new Date(today);
        date.setDate(date.getDate() + (t.day_offset || 0));
        return {
          user_id: user.id,
          title: t.title,
          description: t.description,
          scheduled_date: format(date, "yyyy-MM-dd"),
          scheduled_time: t.time || "09:00",
          is_ai_generated: true,
          week_number: getWeek(date, { weekStartsOn: 1 }),
          year: getYear(date),
        };
      });

      const { error: insertError } = await supabase.from("tasks").insert(tasksToInsert);
      if (insertError) throw insertError;

      toast.success(`${tasksToInsert.length} tarefas geradas pela IA!`);
      fetchData();
    } catch (err: any) {
      toast.error(err.message || "Erro ao gerar tarefas");
    } finally {
      setGeneratingTasks(false);
    }
  };

  const addTask = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const date = new Date(newDate + "T00:00:00");
    const { error } = await supabase.from("tasks").insert({
      user_id: user.id,
      title: newTitle,
      description: newDesc || null,
      scheduled_date: newDate,
      scheduled_time: newTime,
      week_number: getWeek(date, { weekStartsOn: 1 }),
      year: getYear(date),
    });
    if (error) { toast.error(error.message); return; }
    toast.success("Tarefa adicionada!");
    setNewTitle(""); setNewDesc(""); setAddDialogOpen(false);
    fetchData();
  };

  const toggleTask = async (task: Task) => {
    const completed = !task.is_completed;
    const { error } = await supabase.from("tasks").update({
      is_completed: completed,
      completed_at: completed ? new Date().toISOString() : null,
    }).eq("id", task.id);
    if (error) { toast.error(error.message); return; }
    fetchData();
  };

  const addAchievement = async (type: "daily" | "weekly") => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !achievementTitle.trim()) return;
    const today = new Date();
    const { error } = await supabase.from("achievements").insert({
      user_id: user.id,
      title: achievementTitle,
      achievement_date: format(today, "yyyy-MM-dd"),
      achievement_type: type,
      week_number: getWeek(today, { weekStartsOn: 1 }),
      month: today.getMonth() + 1,
      year: today.getFullYear(),
    });
    if (error) { toast.error(error.message); return; }
    toast.success("Conquista registrada! 🏆");
    setAchievementTitle(""); setAchievementDialogOpen(false);
    fetchData();
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <OceanBackground />
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const dailyAchievements = achievements.filter(a => a.achievement_type === "daily");
  const weeklyAchievements = achievements.filter(a => a.achievement_type === "weekly");

  return (
    <div className="min-h-screen relative" style={theme.backgroundImage ? { backgroundImage: `url(${theme.backgroundImage})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}>
      {!theme.backgroundImage && <OceanBackground />}

      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-card/70 backdrop-blur-md">
        <div className="mx-auto max-w-2xl px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Anchor className="h-6 w-6 text-primary" />
            <h1 className="font-display text-2xl tracking-wider text-foreground">Manual de Bordo</h1>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={toggleNotifications} title={notifEnabled ? "Desativar notificações" : "Ativar notificações"}>
              {notifEnabled ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
            </Button>
            <ThemeSwitcher />
            <Button variant="ghost" size="sm" onClick={() => navigate("/quests")}>
              🏴‍☠️
            </Button>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Welcome */}
      <section className="relative z-[1] mx-auto max-w-2xl px-4 pt-6">
        <motion.div
          className="bg-card/80 backdrop-blur-sm rounded-xl border border-border p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="text-foreground font-display text-xl tracking-wide">
            Olá, {profile?.full_name || "Tripulante"}! {theme.icons.welcome}
          </p>
          <p className="text-muted-foreground text-sm mt-1">{profile?.objectives}</p>
        </motion.div>
      </section>

      {/* Tabs */}
      <section className="relative z-[1] mx-auto max-w-2xl px-4 pt-4">
        <div className="flex gap-2">
          <Button
            variant={selectedTab === "tasks" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedTab("tasks")}
          >
            {theme.icons.tasks} Tarefas Semanais
          </Button>
          <Button
            variant={selectedTab === "achievements" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedTab("achievements")}
          >
            {theme.icons.achievements} Conquistas
          </Button>
        </div>
      </section>

      <main className="relative z-[1] mx-auto max-w-2xl px-4 py-4 pb-20">
        {selectedTab === "tasks" && (
          <>
            {/* Week Navigation */}
            <div className="flex items-center justify-between mb-4 bg-card/80 backdrop-blur-sm rounded-xl border border-border p-3">
              <Button variant="ghost" size="icon" onClick={() => setCurrentWeekStart(addWeeks(currentWeekStart, -1))}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="font-display text-sm tracking-wide text-foreground">
                Semana {weekNumber} — {format(currentWeekStart, "dd MMM", { locale: ptBR })} a {format(weekEnd, "dd MMM yyyy", { locale: ptBR })}
              </span>
              <Button variant="ghost" size="icon" onClick={() => setCurrentWeekStart(addWeeks(currentWeekStart, 1))}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 mb-4">
              <Button onClick={generateAITasks} disabled={generatingTasks} size="sm" className="flex-1">
                {generatingTasks ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : theme.icons.ai}
                {generatingTasks ? "Gerando..." : "Gerar Tarefas com IA"}
              </Button>
              <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Plus className="h-4 w-4 mr-1" /> Adicionar
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle className="font-display">Nova Tarefa</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-3">
                    <div>
                      <Label>Título</Label>
                      <Input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Nome da tarefa" />
                    </div>
                    <div>
                      <Label>Descrição</Label>
                      <Textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Detalhes (opcional)" />
                    </div>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <Label>Data</Label>
                        <Input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
                      </div>
                      <div className="flex-1">
                        <Label>Hora</Label>
                        <Input type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)} />
                      </div>
                    </div>
                    <Button onClick={addTask} className="w-full" disabled={!newTitle.trim()}>Adicionar Tarefa</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* Tasks by Day */}
            <div className="space-y-4">
              {weekDays.map((day) => {
                const dayTasks = tasks.filter((t) => isSameDay(new Date(t.scheduled_date + "T00:00:00"), day));
                const isToday = isSameDay(day, new Date());
                return (
                  <motion.div
                    key={day.toISOString()}
                    className={`bg-card/80 backdrop-blur-sm rounded-xl border p-4 ${isToday ? "border-primary/50 shadow-md shadow-primary/10" : "border-border"}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <p className={`font-display text-sm tracking-wide ${isToday ? "text-primary" : "text-foreground"}`}>
                        {format(day, "EEEE, dd/MM", { locale: ptBR })}
                        {isToday && ` ${theme.icons.star}`}
                      </p>
                      <span className="text-xs text-muted-foreground">{dayTasks.length} tarefa(s)</span>
                    </div>
                    {dayTasks.length === 0 ? (
                      <p className="text-xs text-muted-foreground italic">Nenhuma tarefa para este dia</p>
                    ) : (
                      <div className="space-y-2">
                        {dayTasks.map((task) => (
                          <div
                            key={task.id}
                            className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-all ${task.is_completed ? "bg-primary/10 opacity-70" : "hover:bg-accent"}`}
                            onClick={() => toggleTask(task)}
                          >
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${task.is_completed ? "bg-primary border-primary" : "border-muted-foreground"}`}>
                              {task.is_completed && <span className="text-primary-foreground text-xs">{theme.icons.complete}</span>}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-medium ${task.is_completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
                                {task.title}
                                {task.is_ai_generated && ` ${theme.icons.ai}`}
                              </p>
                              {task.description && (
                                <p className="text-xs text-muted-foreground truncate">{task.description}</p>
                              )}
                            </div>
                            {task.scheduled_time && (
                              <span className="text-xs text-muted-foreground whitespace-nowrap">
                                {task.scheduled_time.slice(0, 5)}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </>
        )}

        {selectedTab === "achievements" && (
          <>
            <div className="flex justify-between items-center mb-4">
              <p className="font-display text-lg tracking-wide text-foreground">
                {theme.icons.achievements} Conquistas — {format(new Date(), "MMMM yyyy", { locale: ptBR })}
              </p>
              <Dialog open={achievementDialogOpen} onOpenChange={setAchievementDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline">
                    <Plus className="h-4 w-4 mr-1" /> Registrar
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle className="font-display">Registrar Conquista</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-3">
                    <div>
                      <Label>Título da Conquista</Label>
                      <Input value={achievementTitle} onChange={(e) => setAchievementTitle(e.target.value)} placeholder="Ex: Completei todas as tarefas!" />
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={() => addAchievement("daily")} className="flex-1" disabled={!achievementTitle.trim()}>
                        {theme.icons.daily} Conquista Diária
                      </Button>
                      <Button onClick={() => addAchievement("weekly")} className="flex-1" variant="secondary" disabled={!achievementTitle.trim()}>
                        {theme.icons.weekly} Conquista Semanal
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* Daily Achievements */}
            <div className="mb-6">
              <p className="font-display text-sm tracking-wide text-muted-foreground mb-2">{theme.icons.daily} Conquistas Diárias</p>
              {dailyAchievements.length === 0 ? (
                <p className="text-xs text-muted-foreground italic bg-card/80 rounded-xl p-4 border border-border">Nenhuma conquista diária registrada neste mês</p>
              ) : (
                <div className="space-y-2">
                  {dailyAchievements.map((a) => (
                    <motion.div key={a.id} className="bg-card/80 backdrop-blur-sm rounded-xl border border-border p-3 flex items-center gap-3"
                      initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
                      <Trophy className="h-4 w-4 text-primary flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-foreground font-medium">{a.title}</p>
                        <p className="text-xs text-muted-foreground">{format(new Date(a.achievement_date + "T00:00:00"), "dd/MM/yyyy")}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Weekly Achievements */}
            <div>
              <p className="font-display text-sm tracking-wide text-muted-foreground mb-2">{theme.icons.weekly} Conquistas Semanais</p>
              {weeklyAchievements.length === 0 ? (
                <p className="text-xs text-muted-foreground italic bg-card/80 rounded-xl p-4 border border-border">Nenhuma conquista semanal registrada neste mês</p>
              ) : (
                <div className="space-y-2">
                  {weeklyAchievements.map((a) => (
                    <motion.div key={a.id} className="bg-card/80 backdrop-blur-sm rounded-xl border border-border p-3 flex items-center gap-3"
                      initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
                      <Trophy className="h-4 w-4 text-primary flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-foreground font-medium">{a.title}</p>
                        <p className="text-xs text-muted-foreground">Semana {a.week_number} — {format(new Date(a.achievement_date + "T00:00:00"), "dd/MM/yyyy")}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
