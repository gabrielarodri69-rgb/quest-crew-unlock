import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { Anchor, Plus, LogOut, Trophy, ChevronLeft, ChevronRight, Loader2, Edit3, Check, X, Bell } from "lucide-react";
import ConfettiEffect from "@/components/ConfettiEffect";
import StrawHatName from "@/components/StrawHatName";
import ZoroSword from "@/components/ZoroSword";
import WantedPosterTrophy from "@/components/WantedPosterTrophy";
import ProfileTab from "@/components/ProfileTab";
import ActivityLogTab from "@/components/ActivityLogTab";
import VictoryCard from "@/components/VictoryCard";
import PremiumWallpaper from "@/components/PremiumWallpaper";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import OceanBackground from "@/components/OceanBackground";
import GoldCoins from "@/components/GoldCoins";
import SeaDecorations from "@/components/SeaDecorations";
import CompletionTags from "@/components/CompletionTags";
import MissionsDrawer from "@/components/MissionsDrawer";
import TaskCalendarTab from "@/components/TaskCalendarTab";
import { useNotifications } from "@/hooks/useNotifications";
import { format, startOfWeek, endOfWeek, addWeeks, eachDayOfInterval, isSameDay, getWeek, getYear, isBefore, startOfDay } from "date-fns";
import { ptBR } from "date-fns/locale";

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

const CHARACTER_POOL = [
  { name: "Luffy", src: luffy, emoji: "🥩" },
  { name: "Zoro", src: zoro, emoji: "⚔️" },
  { name: "Nami", src: nami, emoji: "🧭" },
  { name: "Sanji", src: sanji, emoji: "🍳" },
  { name: "Robin", src: robin, emoji: "📚" },
  { name: "Chopper", src: chopper, emoji: "🍎" },
  { name: "Franky", src: franky, emoji: "🔧" },
  { name: "Brook", src: brook, emoji: "🎵" },
  { name: "Jinbe", src: jinbe, emoji: "🌊" },
  { name: "Usopp", src: usopp, emoji: "🎯" },
];

function getCharacterForTask(taskId: string) {
  let hash = 0;
  for (let i = 0; i < taskId.length; i++) {
    hash = ((hash << 5) - hash) + taskId.charCodeAt(i);
    hash |= 0;
  }
  return CHARACTER_POOL[Math.abs(hash) % CHARACTER_POOL.length];
}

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
  avatar_url?: string | null;
  avatar_type?: string | null;
}

const WaveTransition = ({ children, tabKey }: { children: React.ReactNode; tabKey: string }) => (
  <motion.div
    key={tabKey}
    initial={{ opacity: 0, y: 30, filter: "blur(6px)" }}
    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
    exit={{ opacity: 0, y: -20, filter: "blur(6px)" }}
    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
);

export default function Dashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [questProgressCount, setQuestProgressCount] = useState(0);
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
  const [selectedTab, setSelectedTab] = useState<"tasks" | "calendar" | "achievements" | "profile" | "log">("tasks");
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTaskTitle, setEditTaskTitle] = useState("");
  const [editTaskDesc, setEditTaskDesc] = useState("");
  const [showConfetti, setShowConfetti] = useState(false);
  const [tagInfo, setTagInfo] = useState({ show: false, x: 0, y: 0 });
  const [showVictoryCard, setShowVictoryCard] = useState(false);
  const tagCounter = useRef(0);
  const notifiedToday = useRef(false);
  const savingTrophy = useRef(false);

  const { checkPendingTasks, requestPermission } = useNotifications();

  const weekEnd = endOfWeek(currentWeekStart, { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({ start: currentWeekStart, end: weekEnd });
  const weekNumber = getWeek(currentWeekStart, { weekStartsOn: 1 });
  const year = getYear(currentWeekStart);
  const today = startOfDay(new Date());

  // Premium = completed all tasks AND all quests for the current month
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();
  const monthTasks = allTasks.filter((t) => {
    const d = new Date(t.scheduled_date + "T00:00:00");
    return d.getMonth() + 1 === currentMonth && d.getFullYear() === currentYear && isBefore(startOfDay(d), startOfDay(new Date()));
  });
  const isPremium = monthTasks.length > 0 && monthTasks.every((t) => t.is_completed);

  // Check if weekly tasks + quests are all done (for victory card & premium icons)
  const weekTasks = tasks;
  const allWeekTasksDone = weekTasks.length > 0 && weekTasks.every((t) => t.is_completed);

  const checkWeeklyAchievement = useCallback(async (weekTasks: Task[], wn: number, yr: number) => {
    if (weekTasks.length === 0) return;
    const allDone = weekTasks.every((t) => t.is_completed);
    if (!allDone) return;
    // Ao trocar de semana, a lista antiga ainda está na tela por um instante.
    // Sem esta checagem, o troféu iria para a semana errada.
    const start = format(currentWeekStart, "yyyy-MM-dd");
    const end = format(endOfWeek(currentWeekStart, { weekStartsOn: 1 }), "yyyy-MM-dd");
    if (!weekTasks.every((t) => t.scheduled_date >= start && t.scheduled_date <= end)) return;
    const existing = achievements.find(
      (a) => a.achievement_type === "weekly_trophy" && a.week_number === wn && a.year === yr
    );
    if (existing || savingTrophy.current) return;
    savingTrophy.current = true;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { savingTrophy.current = false; return; }
    const { data: trophy, error } = await supabase.from("achievements").insert({
      user_id: user.id,
      title: `Semana ${wn} Completa!`,
      description: "Todas as tarefas da semana concluídas",
      achievement_date: format(new Date(), "yyyy-MM-dd"),
      achievement_type: "weekly_trophy",
      week_number: wn,
      month: new Date().getMonth() + 1,
      year: yr,
    }).select().single();
    savingTrophy.current = false;
    if (error) {
      console.error("Erro ao salvar troféu:", error);
      toast.error("Não foi possível salvar seu troféu. Tente recarregar a página.");
      return;
    }
    if (trophy) {
      setAchievements((prev) => [trophy, ...prev]);
      toast.success("🏆 Troféu desbloqueado! Semana completa!");
      setShowConfetti(true);
      setShowVictoryCard(true);
      setTimeout(() => setShowConfetti(false), 4000);
    }
  }, [achievements, currentWeekStart]);

  const fetchData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { navigate("/register"); return; }

    const todayStr = format(new Date(), "yyyy-MM-dd");
    const [profileRes, tasksRes, allTasksRes, achievementsRes, questRes] = await Promise.all([
      supabase.from("profiles").select("full_name, objectives, avatar_url, avatar_type").eq("user_id", user.id).single(),
      supabase.from("tasks").select("*").eq("user_id", user.id).gte("scheduled_date", format(currentWeekStart, "yyyy-MM-dd")).lte("scheduled_date", format(weekEnd, "yyyy-MM-dd")).order("scheduled_date").order("scheduled_time"),
      supabase.from("tasks").select("*").eq("user_id", user.id).order("scheduled_date").order("scheduled_time"),
      supabase.from("achievements").select("*").eq("user_id", user.id).order("achievement_date", { ascending: false }),
      supabase.from("quest_progress").select("quest_id").eq("user_id", user.id).eq("completed_date", todayStr),
    ]);

    if (profileRes.data) setProfile(profileRes.data as Profile);
    if (tasksRes.data) setTasks(tasksRes.data);
    if (allTasksRes.data) setAllTasks(allTasksRes.data);
    if (achievementsRes.data) setAchievements(achievementsRes.data);
    if (questRes.data) setQuestProgressCount(questRes.data.length);
    setLoading(false);

    if (!notifiedToday.current && tasksRes.data) {
      const pendingToday = tasksRes.data.filter(
        (t) => t.scheduled_date === todayStr && !t.is_completed
      ).length;
      if (pendingToday > 0) {
        checkPendingTasks(pendingToday);
        notifiedToday.current = true;
      }
    }
  }, [currentWeekStart, navigate, checkPendingTasks]);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) navigate("/register");
    });
    fetchData();
    return () => subscription.unsubscribe();
  }, [fetchData, navigate]);

  useEffect(() => {
    if (tasks.length > 0) {
      checkWeeklyAchievement(tasks, weekNumber, year);
    }
  }, [tasks, weekNumber, year, checkWeeklyAchievement]);

  const logTaskActivity = async (taskTitle: string, taskId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const userName = profile?.full_name || "Tripulante";
    await supabase.from("activity_log").insert({
      user_id: user.id,
      user_name: userName,
      action_type: "task_completed",
      message: `Missão Cumprida, Capitão! Tarefa "${taskTitle}" concluída.`,
      task_id: taskId,
    });
  };

  const generateAITasks = async () => {
    if (!profile) return;
    setGeneratingTasks(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-tasks");
      if (error) {
        // A mensagem em português vem no corpo da resposta da função
        const body = error instanceof FunctionsHttpError ? await error.context.json().catch(() => null) : null;
        throw new Error(body?.error || "Não foi possível gerar as tarefas agora.");
      }
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !data?.tasks?.length) throw new Error("A IA não devolveu tarefas. Tente de novo.");
      const todayDate = new Date();
      const tasksToInsert = data.tasks.map((t: any) => {
        const date = new Date(todayDate);
        date.setDate(date.getDate() + (t.day_offset || 0));
        return {
          user_id: user.id, title: t.title, description: t.description,
          scheduled_date: format(date, "yyyy-MM-dd"), scheduled_time: t.time || "09:00",
          is_ai_generated: true, week_number: getWeek(date, { weekStartsOn: 1 }), year: getYear(date),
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
      user_id: user.id, title: newTitle, description: newDesc || null,
      scheduled_date: newDate, scheduled_time: newTime,
      week_number: getWeek(date, { weekStartsOn: 1 }), year: getYear(date),
    });
    if (error) { toast.error(error.message); return; }
    toast.success("Tarefa adicionada!");
    setNewTitle(""); setNewDesc(""); setAddDialogOpen(false);
    fetchData();
  };

  const toggleTask = async (task: Task, e: React.MouseEvent) => {
    const completed = !task.is_completed;
    const { error } = await supabase.from("tasks").update({
      is_completed: completed, completed_at: completed ? new Date().toISOString() : null,
    }).eq("id", task.id);
    if (error) { toast.error(error.message); return; }
    if (completed) {
      tagCounter.current += 1;
      setTagInfo({ show: false, x: 0, y: 0 });
      setTimeout(() => setTagInfo({ show: true, x: e.clientX, y: e.clientY }), 10);
      logTaskActivity(task.title, task.id);
    }
    fetchData();
  };

  const saveTaskEdit = async (taskId: string) => {
    const { error } = await supabase.from("tasks").update({
      title: editTaskTitle, description: editTaskDesc || null,
    }).eq("id", taskId);
    if (error) { toast.error(error.message); return; }
    setEditingTaskId(null);
    fetchData();
  };

  const startEditTask = (task: Task) => {
    setEditingTaskId(task.id);
    setEditTaskTitle(task.title);
    setEditTaskDesc(task.description || "");
  };

  const addAchievement = async (type: "daily" | "weekly") => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !achievementTitle.trim()) return;
    const todayDate = new Date();
    const { error } = await supabase.from("achievements").insert({
      user_id: user.id, title: achievementTitle,
      achievement_date: format(todayDate, "yyyy-MM-dd"),
      achievement_type: type,
      week_number: getWeek(todayDate, { weekStartsOn: 1 }),
      month: todayDate.getMonth() + 1, year: todayDate.getFullYear(),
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

  const getTaskStatusStyle = (task: Task) => {
    if (task.is_completed) return "border-l-4 border-l-green-500";
    const taskDate = startOfDay(new Date(task.scheduled_date + "T00:00:00"));
    if (isBefore(taskDate, today)) return "border-l-4 border-l-red-500";
    return "border-l-4 border-l-yellow-500";
  };

  const getTaskStatusIcon = (task: Task) => {
    if (task.is_completed) return "✅";
    const taskDate = startOfDay(new Date(task.scheduled_date + "T00:00:00"));
    if (isBefore(taskDate, today)) return <ZoroSword className="w-4 h-8" />;
    return "⏳";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <OceanBackground />
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const weeklyTrophies = achievements.filter((a) => a.achievement_type === "weekly_trophy");
  const dailyAchievements = achievements.filter((a) => a.achievement_type === "daily");
  const weeklyAchievements = achievements.filter((a) => a.achievement_type === "weekly");

  return (
    <div className="min-h-screen relative">
      <OceanBackground />
      <GoldCoins />
      <CompletionTags show={tagInfo.show} x={tagInfo.x} y={tagInfo.y} />
      <ConfettiEffect active={showConfetti} />

      <AnimatePresence>
        {showVictoryCard && profile && (
          <VictoryCard
            userName={profile.full_name}
            weekNumber={weekNumber}
            onClose={() => setShowVictoryCard(false)}
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-card/70 backdrop-blur-md">
        <div className="mx-auto max-w-2xl px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Anchor className="h-6 w-6 text-primary" />
            <motion.div
              className="px-4 py-1.5 rounded-xl bg-card/90 backdrop-blur-sm border border-primary/20"
              style={{ boxShadow: "0 8px 25px -5px rgba(255, 215, 0, 0.25), 0 4px 10px -3px rgba(0,0,0,0.15)" }}
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              <h1 className="font-display text-2xl tracking-wider" style={{ color: "#FFD700" }}>
                Manual de Bordo — Agenda Diária
              </h1>
            </motion.div>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" aria-label="Ativar notificações de tarefas pendentes" onClick={() => requestPermission().then((ok) => {
              if (ok) toast.success("Notificações ativadas! 🔔");
              else toast.error("Permissão de notificação negada");
            })}>
              <Bell className="h-4 w-4" />
            </Button>
            <MissionsDrawer />
            <Button variant="ghost" size="icon" aria-label="Sair da conta" onClick={handleLogout}>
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
            <StrawHatName name={profile?.full_name || "Tripulante"} />
          </p>
          <p className="text-muted-foreground text-sm mt-1">
            Bem-vindo tripulante! Não tire os olhos do horizonte.. 🏴‍☠️
          </p>
        </motion.div>
      </section>

      {/* Tabs */}
      <section className="relative z-[1] mx-auto max-w-2xl px-4 pt-4">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {([
            { key: "tasks", label: "📋 Tarefas" },
            { key: "calendar", label: "📅 Calendário" },
            { key: "achievements", label: "🏆 Conquistas" },
            { key: "log", label: "📜 Diário" },
            { key: "profile", label: "👤 Perfil" },
          ] as const).map((tab) => (
            <Button
              key={tab.key}
              variant={selectedTab === tab.key ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedTab(tab.key)}
              className="whitespace-nowrap"
            >
              {tab.label}
            </Button>
          ))}
        </div>
      </section>

      <main className="relative z-[1] mx-auto max-w-2xl px-4 py-4 pb-20">
        <AnimatePresence mode="wait">
          {selectedTab === "tasks" && (
            <WaveTransition tabKey="tasks">
              {/* Week Navigation */}
              <div className="flex items-center justify-between mb-4 bg-card/80 backdrop-blur-sm rounded-xl border border-border p-3">
                <Button variant="ghost" size="icon" aria-label="Semana anterior" onClick={() => setCurrentWeekStart(addWeeks(currentWeekStart, -1))}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="font-display text-sm tracking-wide text-foreground">
                  Semana {weekNumber} — {format(currentWeekStart, "dd MMM", { locale: ptBR })} a {format(weekEnd, "dd MMM yyyy", { locale: ptBR })}
                </span>
                <Button variant="ghost" size="icon" aria-label="Próxima semana" onClick={() => setCurrentWeekStart(addWeeks(currentWeekStart, 1))}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 mb-4">
                <Button onClick={generateAITasks} disabled={generatingTasks} size="sm" className="flex-1">
                  {generatingTasks ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <img src={chopper} alt="" className="w-5 h-5 rounded-full mr-1" />}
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
                      <div><Label>Título</Label><Input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Nome da tarefa" /></div>
                      <div><Label>Descrição</Label><Textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Detalhes (opcional)" /></div>
                      <div className="flex gap-2">
                        <div className="flex-1"><Label>Data</Label><Input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} /></div>
                        <div className="flex-1"><Label>Hora</Label><Input type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)} /></div>
                      </div>
                      <Button onClick={addTask} className="w-full" disabled={!newTitle.trim()}>Adicionar Tarefa</Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              {/* Tasks feed */}
              <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1" style={{ scrollbarWidth: "thin" }}>
                {weekDays.map((day, dayIndex) => {
                  const dayTasks = tasks.filter((t) => isSameDay(new Date(t.scheduled_date + "T00:00:00"), day));
                  const isToday = isSameDay(day, new Date());
                  return (
                    <motion.div
                      key={day.toISOString()}
                      className={`relative bg-card/80 backdrop-blur-sm rounded-2xl border p-4 transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/15 ${isToday ? "border-primary/50 shadow-md shadow-primary/10" : "border-border"}`}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: dayIndex * 0.08, duration: 0.5, ease: "easeOut" }}
                      style={{ transform: "perspective(800px) rotateX(1deg)", transformStyle: "preserve-3d" }}
                    >
                      <SeaDecorations />
                      <div className="flex items-center justify-between mb-2">
                        <p className={`font-display text-sm tracking-wide ${isToday ? "text-primary" : "text-foreground"}`}>
                          {format(day, "EEEE, dd/MM", { locale: ptBR })}
                          {isToday && " ⭐"}
                        </p>
                        <span className="text-xs text-muted-foreground">{dayTasks.length} tarefa(s)</span>
                      </div>
                      {dayTasks.length === 0 ? (
                        <p className="text-xs text-muted-foreground italic">Nenhuma tarefa para este dia</p>
                      ) : (
                        <div className="space-y-2">
                          {dayTasks.map((task, taskIndex) => {
                            const character = getCharacterForTask(task.id);
                            return (
                              <motion.div
                                key={task.id}
                                className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 hover:scale-[1.02] hover:shadow-md hover:shadow-primary/10 bg-card/90 ${getTaskStatusStyle(task)} ${task.is_completed ? "opacity-80" : ""}`}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: dayIndex * 0.08 + taskIndex * 0.04, duration: 0.4 }}
                                style={{ boxShadow: "0 4px 14px -3px rgba(0,0,0,0.1)" }}
                              >
                                {editingTaskId === task.id ? (
                                  <div className="flex-1 space-y-2" onClick={(e) => e.stopPropagation()}>
                                    <Input value={editTaskTitle} onChange={(e) => setEditTaskTitle(e.target.value)} className="text-sm h-8" />
                                    <Input value={editTaskDesc} onChange={(e) => setEditTaskDesc(e.target.value)} placeholder="Descrição" className="text-xs h-7" />
                                    <div className="flex gap-1">
                                      <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => saveTaskEdit(task.id)}><Check className="h-3 w-3" /></Button>
                                      <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => setEditingTaskId(null)}><X className="h-3 w-3" /></Button>
                                    </div>
                                  </div>
                                ) : (
                                  <>
                                    <motion.div
                                      className="flex items-center justify-center w-6 h-6 text-sm flex-shrink-0"
                                      onClick={(e) => toggleTask(task, e)}
                                    >
                                      {getTaskStatusIcon(task)}
                                    </motion.div>
                                    <div className="w-7 h-7 rounded-full overflow-hidden flex-shrink-0 ring-1 ring-border">
                                      <img src={character.src} alt={`Tripulante ${character.name}`} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-1 min-w-0" onClick={(e) => toggleTask(task, e)}>
                                      <p className={`text-sm font-medium ${task.is_completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
                                        {task.title}
                                        {task.is_ai_generated && ` ${character.emoji}`}
                                      </p>
                                      {task.description && (
                                        <p className="text-xs text-muted-foreground truncate">{task.description}</p>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-1">
                                      {task.scheduled_time && (
                                        <span className="text-xs text-muted-foreground whitespace-nowrap">{task.scheduled_time.slice(0, 5)}</span>
                                      )}
                                      <button onClick={(e) => { e.stopPropagation(); startEditTask(task); }} className="p-1 rounded-lg hover:bg-accent transition-colors">
                                        <Edit3 className="h-3 w-3 text-muted-foreground" />
                                      </button>
                                    </div>
                                  </>
                                )}
                              </motion.div>
                            );
                          })}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </WaveTransition>
          )}

          {selectedTab === "calendar" && (
            <WaveTransition tabKey="calendar">
              <TaskCalendarTab tasks={tasks} allTasks={allTasks} />
            </WaveTransition>
          )}

          {selectedTab === "achievements" && (
            <WaveTransition tabKey="achievements">
              <div className="flex justify-between items-center mb-4">
                <p className="font-display text-lg tracking-wide text-foreground">🏆 Conquistas</p>
                <Dialog open={achievementDialogOpen} onOpenChange={setAchievementDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" variant="outline"><Plus className="h-4 w-4 mr-1" /> Registrar</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader><DialogTitle className="font-display">Registrar Conquista</DialogTitle></DialogHeader>
                    <div className="space-y-3">
                      <div><Label>Título da Conquista</Label><Input value={achievementTitle} onChange={(e) => setAchievementTitle(e.target.value)} placeholder="Ex: Completei todas as tarefas!" /></div>
                      <div className="flex gap-2">
                        <Button onClick={() => addAchievement("daily")} className="flex-1" disabled={!achievementTitle.trim()}>📅 Diária</Button>
                        <Button onClick={() => addAchievement("weekly")} className="flex-1" variant="secondary" disabled={!achievementTitle.trim()}>📆 Semanal</Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              {weeklyTrophies.length > 0 && (
                <div className="mb-6">
                  <p className="font-display text-sm tracking-wide text-muted-foreground mb-3">🏴‍☠️ Troféus Semanais — Cartazes de Procurado</p>
                  <div className="grid grid-cols-2 gap-3">
                    {weeklyTrophies.map((a) => (
                      <WantedPosterTrophy
                        key={a.id}
                        title={a.title}
                        weekNumber={a.week_number}
                        date={format(new Date(a.achievement_date + "T00:00:00"), "dd/MM/yyyy")}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Premium Wallpaper */}
              <div className="mb-6">
                <PremiumWallpaper unlocked={isPremium} />
              </div>

              <div className="mb-6">
                <p className="font-display text-sm tracking-wide text-muted-foreground mb-2">📅 Conquistas Diárias</p>
                {dailyAchievements.length === 0 ? (
                  <p className="text-xs text-muted-foreground italic bg-card/80 rounded-xl p-4 border border-border">Nenhuma conquista diária registrada</p>
                ) : (
                  <div className="space-y-2">
                    {dailyAchievements.map((a, i) => (
                      <motion.div key={a.id} className="bg-card/80 backdrop-blur-sm rounded-xl border border-border p-3 flex items-center gap-3"
                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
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

              <div>
                <p className="font-display text-sm tracking-wide text-muted-foreground mb-2">📆 Conquistas Semanais</p>
                {weeklyAchievements.length === 0 ? (
                  <p className="text-xs text-muted-foreground italic bg-card/80 rounded-xl p-4 border border-border">Nenhuma conquista semanal registrada</p>
                ) : (
                  <div className="space-y-2">
                    {weeklyAchievements.map((a, i) => (
                      <motion.div key={a.id} className="bg-card/80 backdrop-blur-sm rounded-xl border border-border p-3 flex items-center gap-3"
                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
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
            </WaveTransition>
          )}

          {selectedTab === "log" && (
            <WaveTransition tabKey="log">
              <ActivityLogTab />
            </WaveTransition>
          )}

          {selectedTab === "profile" && profile && (
            <WaveTransition tabKey="profile">
              <ProfileTab profile={profile} isPremium={isPremium} onProfileUpdate={fetchData} />
            </WaveTransition>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
