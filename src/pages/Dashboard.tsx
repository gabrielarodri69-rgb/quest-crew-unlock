import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, Edit3, Hourglass, Loader2, Plus, Sparkles, Trophy, X } from "lucide-react";
import ConfettiEffect from "@/components/ConfettiEffect";
import ProfileTab from "@/components/ProfileTab";
import ActivityLogTab from "@/components/ActivityLogTab";
import VictoryCard from "@/components/VictoryCard";
import PremiumWallpaper from "@/components/PremiumWallpaper";
import WeekSeal from "@/components/WeekSeal";
import YearMap from "@/components/YearMap";
import AppShell from "@/components/AppShell";
import CrewPortrait from "@/components/CrewPortrait";
import ProfileAvatar from "@/components/ProfileAvatar";
import CompletionTags from "@/components/CompletionTags";
import TaskCalendarTab from "@/components/TaskCalendarTab";
import { BonesX } from "@/components/CurseMarks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useNotifications } from "@/hooks/useNotifications";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import { CURSE_NAMES, useVoyage } from "@/hooks/useVoyage";
import GrinningSkeletons from "@/components/GrinningSkeletons";
import SoulChests from "@/components/SoulChests";
import { CREW, crewFor } from "@/data/crew";
import { format, startOfWeek, endOfWeek, addWeeks, eachDayOfInterval, isSameDay, getWeek, getYear, isBefore, startOfDay } from "date-fns";
import { ptBR } from "date-fns/locale";

type Aba = "semana" | "calendario" | "selos" | "diario" | "perfil";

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

const CURSE_TEXT = [
  "Nenhuma dívida com o mar neste mês. Continue assim.",
  "O mar está anotando os dias que você deixou passar.",
  "A tripulação sente algo subindo do fundo. Ainda dá para virar o mês.",
  "Você nos condenou. A tripulação virou alma do mar, e os esqueletos estão rindo.",
];

/** Texto da saudação conforme o humor da tripulação */
function moodText(level: number, crew: ReturnType<typeof useVoyage>["crew"]) {
  if (crew.mood === "angry") {
    return crew.relapse
      ? "Resgatamos a tripulação do fundo do mar e você vacilou de novo. Eles estão furiosos com o marujo."
      : "Ficou tarefa para trás nos últimos dias. A tripulação reparou, e não gostou.";
  }
  if (crew.recentlyRedeemed) return "A maldição foi quebrada. As almas voltaram ao corpo. Não deixe o mar levá-las de novo.";
  return CURSE_TEXT[level];
}

function Section({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="mt-6">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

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
  const [params] = useSearchParams();
  const aba = (params.get("aba") ?? "semana") as Aba;
  const voyage = useVoyage();
  const { playComplete, playUncheck, playVictory } = useSoundEffects();
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTaskTitle, setEditTaskTitle] = useState("");
  const [editTaskDesc, setEditTaskDesc] = useState("");
  const [showConfetti, setShowConfetti] = useState(false);
  const [tagInfo, setTagInfo] = useState({ show: false, x: 0, y: 0 });
  const [showVictoryCard, setShowVictoryCard] = useState(false);
  const notifiedToday = useRef(false);
  const savingTrophy = useRef(false);

  const { checkPendingTasks } = useNotifications();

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
      playVictory();
      setTimeout(() => setShowConfetti(false), 4000);
    }
  }, [achievements, currentWeekStart, playVictory]);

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
      const tasksToInsert = data.tasks.map((t: { title: string; description: string; day_offset?: number; time?: string }) => {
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
      voyage.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao gerar tarefas");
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
    toast.success("Tarefa adicionada à rota.");
    setNewTitle(""); setNewDesc(""); setAddDialogOpen(false);
    fetchData();
    voyage.refresh();
  };

  const toggleTask = async (task: Task, e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const completed = !task.is_completed;
    const { error } = await supabase.from("tasks").update({
      is_completed: completed, completed_at: completed ? new Date().toISOString() : null,
    }).eq("id", task.id);
    if (error) { toast.error(error.message); return; }
    if (completed) {
      playComplete();
      setTagInfo({ show: false, x: 0, y: 0 });
      setTimeout(() => setTagInfo({ show: true, x: rect.left + rect.width / 2, y: rect.top }), 10);
      logTaskActivity(task.title, task.id);
    } else {
      playUncheck();
    }
    fetchData();
    voyage.refresh();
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


  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Carregando" />
      </div>
    );
  }

  const weeklyTrophies = achievements.filter((a) => a.achievement_type === "weekly_trophy");
  const dailyAchievements = achievements.filter((a) => a.achievement_type === "daily");
  const weeklyAchievements = achievements.filter((a) => a.achievement_type === "weekly");
  const curse = voyage.thisMonth;
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";

  const taskRow = (task: Task) => {
    const c = crewFor(task.id);
    const late = !task.is_completed && isBefore(startOfDay(new Date(task.scheduled_date + "T00:00:00")), today);
    if (editingTaskId === task.id) {
      return (
        <li key={task.id} className="flex flex-col gap-2 rounded-xl bg-background/60 p-3">
          <Label htmlFor={`t-${task.id}`} className="sr-only">Título</Label>
          <Input id={`t-${task.id}`} value={editTaskTitle} onChange={(e) => setEditTaskTitle(e.target.value)} />
          <Label htmlFor={`d-${task.id}`} className="sr-only">Descrição</Label>
          <Input id={`d-${task.id}`} value={editTaskDesc} onChange={(e) => setEditTaskDesc(e.target.value)} placeholder="Descrição" />
          <div className="flex gap-2">
            <Button size="sm" className="h-10" onClick={() => saveTaskEdit(task.id)}><Check className="mr-1 h-4 w-4" aria-hidden /> Salvar</Button>
            <Button size="sm" variant="ghost" className="h-10" onClick={() => setEditingTaskId(null)}>Cancelar</Button>
          </div>
        </li>
      );
    }
    return (
      <li key={task.id} className={`flex items-center gap-3 rounded-xl p-2.5 ${late ? "bg-[#1a1220]" : "bg-background/60"}`}>
        <div className="shrink-0 overflow-hidden rounded-full border-2" style={{ borderColor: CREW[c].color }}>
          <CrewPortrait id={c} mood={task.is_completed ? "done" : "idle"} size={40} />
        </div>
        <div className="min-w-0 flex-1">
          <p className={`font-bold leading-tight ${task.is_completed ? "text-muted-foreground line-through" : ""}`}>{task.title}</p>
          <p className="truncate text-sm text-muted-foreground">
            {task.scheduled_time?.slice(0, 5)} · {CREW[c].name}{task.is_ai_generated ? " · rota da IA" : ""}
          </p>
        </div>
        {late && <BonesX size={28} label="Atrasada" />}
        <button type="button" onClick={() => startEditTask(task)} aria-label={`Editar ${task.title}`} className="flex h-11 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent">
          <Edit3 className="h-4 w-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={(e) => toggleTask(task, e)}
          aria-pressed={task.is_completed}
          aria-label={`Concluir ${task.title}`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 transition-colors"
          style={{ borderColor: CREW[c].color, background: task.is_completed ? CREW[c].color : "transparent" }}
        >
          {task.is_completed ? <Check className="h-6 w-6 text-background" strokeWidth={3.4} aria-hidden /> : !late && <Hourglass className="h-4 w-4 text-muted-foreground" aria-hidden />}
        </button>
      </li>
    );
  };

  return (
    <AppShell curse={voyage.level} crew={voyage.crew}>
      <CompletionTags show={tagInfo.show} x={tagInfo.x} y={tagInfo.y} />
      <ConfettiEffect active={showConfetti} />
      <AnimatePresence>
        {showVictoryCard && profile && (
          <VictoryCard userName={profile.full_name} weekNumber={weekNumber} onClose={() => setShowVictoryCard(false)} />
        )}
      </AnimatePresence>

      {/* Saudação e o humor do mar */}
      <section className="relative flex items-center gap-4 rounded-2xl border border-border bg-card p-4" aria-live="polite">
        <GrinningSkeletons />
        <ProfileAvatar url={profile?.avatar_url} size={60} />
        <div className="min-w-0">
          <p className="text-sm font-extrabold uppercase text-muted-foreground">{greet}, {profile?.full_name?.split(" ")[0] || "tripulante"}</p>
          <p className="font-display text-3xl leading-tight" style={{ color: ["#ecc95a", "#b9a6d6", "#9b7fc4", "#ff6b6b"][voyage.level] }}>{CURSE_NAMES[voyage.level]}</p>
          <p className="text-muted-foreground">
            {moodText(voyage.level, voyage.crew)}
            {curse.failed > 0 && ` ${curse.failed} ${curse.failed > 1 ? "dias perdidos" : "dia perdido"} em ${format(new Date(), "MMMM", { locale: ptBR })}.`}
          </p>
        </div>
      </section>

      {aba !== "perfil" && aba !== "diario" && <SoulChests />}

      <AnimatePresence mode="wait">
        <motion.div key={aba} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          {aba === "semana" && (
            <>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1">
                  <button type="button" aria-label="Semana anterior" onClick={() => setCurrentWeekStart(addWeeks(currentWeekStart, -1))} className="flex h-11 w-11 items-center justify-center rounded-xl bg-card hover:bg-accent">
                    <ChevronLeft className="h-5 w-5" aria-hidden />
                  </button>
                  <div className="px-2">
                    <p className="text-sm font-extrabold uppercase text-muted-foreground">Semana {weekNumber}</p>
                    <h1 className="font-display text-3xl leading-none">
                      {format(currentWeekStart, "d MMM", { locale: ptBR })} a {format(weekEnd, "d MMM", { locale: ptBR })}
                    </h1>
                  </div>
                  <button type="button" aria-label="Próxima semana" onClick={() => setCurrentWeekStart(addWeeks(currentWeekStart, 1))} className="flex h-11 w-11 items-center justify-center rounded-xl bg-card hover:bg-accent">
                    <ChevronRight className="h-5 w-5" aria-hidden />
                  </button>
                </div>
                <div className="flex w-full gap-2 sm:w-auto">
                  <Button onClick={generateAITasks} disabled={generatingTasks} className="h-11 flex-1 sm:flex-none">
                    {generatingTasks ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden /> : <Sparkles className="mr-2 h-4 w-4" aria-hidden />}
                    {generatingTasks ? "Zefa está traçando..." : "Rota da Zefa (IA)"}
                  </Button>
                  <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="h-11"><Plus className="mr-1 h-4 w-4" aria-hidden /> Tarefa</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader><DialogTitle className="font-display text-3xl font-normal">Nova tarefa</DialogTitle></DialogHeader>
                      <div className="space-y-3">
                        <div><Label htmlFor="nt">Título</Label><Input id="nt" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Nome da tarefa" /></div>
                        <div><Label htmlFor="nd">Descrição</Label><Textarea id="nd" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Detalhes (opcional)" /></div>
                        <div className="flex gap-2">
                          <div className="flex-1"><Label htmlFor="ndt">Data</Label><Input id="ndt" type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} /></div>
                          <div className="flex-1"><Label htmlFor="nh">Hora</Label><Input id="nh" type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)} /></div>
                        </div>
                        <Button onClick={addTask} className="h-11 w-full" disabled={!newTitle.trim()}>Adicionar à rota</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
                {weekDays.map((day) => {
                  const dayTasks = tasks.filter((t) => isSameDay(new Date(t.scheduled_date + "T00:00:00"), day));
                  const isToday = isSameDay(day, new Date());
                  const stat = voyage.day(day);
                  return (
                    <section key={day.toISOString()} className={`relative min-w-0 rounded-2xl border bg-card p-3 sm:p-4 ${isToday ? "border-primary" : "border-border"}`}>
                      <GrinningSkeletons flip={day.getDay() % 2 === 0} />
                      <div className="mb-2 flex items-center justify-between gap-2 px-1">
                        <h3 className={`font-extrabold capitalize ${isToday ? "text-primary" : ""}`}>
                          {format(day, "EEEE, d", { locale: ptBR })}{isToday && " · hoje"}
                        </h3>
                        {stat.success !== null ? (
                          <span className={`flex items-center gap-1 text-sm font-extrabold ${stat.failed ? "text-[#e9dfc6]" : "text-primary"}`}>
                            {stat.failed && <BonesX size={20} />}{stat.success}%
                          </span>
                        ) : (
                          <span className="text-sm text-muted-foreground">{dayTasks.length} {dayTasks.length === 1 ? "tarefa" : "tarefas"}</span>
                        )}
                      </div>
                      {dayTasks.length === 0 ? (
                        <p className="px-1 pb-1 text-sm italic text-muted-foreground">Nada na rota.</p>
                      ) : (
                        <ul className="flex flex-col gap-1.5">{dayTasks.map(taskRow)}</ul>
                      )}
                    </section>
                  );
                })}
              </div>
            </>
          )}

          {aba === "calendario" && (
            <div className="mt-6"><TaskCalendarTab allTasks={allTasks} voyage={voyage} /></div>
          )}

          {aba === "selos" && (
            <>
              <div className="mt-6 grid grid-cols-3 gap-2">
                {[
                  [weeklyTrophies.length, "semanas fechadas"],
                  [voyage.thisMonth.elapsed - voyage.thisMonth.failed, "dias cumpridos no mês"],
                  [questProgressCount, "quests hoje"],
                ].map(([n, l]) => (
                  <div key={l} className="rounded-2xl border border-border bg-card p-3 text-center">
                    <p className="font-display text-4xl leading-none text-primary">{n}</p>
                    <p className="mt-1 text-sm font-bold text-muted-foreground">{l}</p>
                  </div>
                ))}
              </div>

              <Section title="Selos da semana">
                {weeklyTrophies.length === 0 ? (
                  <p className="rounded-2xl border border-border bg-card p-4 italic text-muted-foreground">Feche todas as tarefas de uma semana e um tripulante deixa o selo dele aqui.</p>
                ) : (
                  <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
                    {weeklyTrophies.map((a) => (
                      <WeekSeal key={a.id} weekNumber={a.week_number} date={format(new Date(a.achievement_date + "T00:00:00"), "dd/MM")} />
                    ))}
                  </ul>
                )}
              </Section>

              <div className="mt-6"><YearMap months={voyage.yearMonths} cursedMonths={voyage.cursedMonths} /></div>

              <div className="mt-6 grid gap-4 lg:grid-cols-2">
                <PremiumWallpaper unlocked={isPremium} />
                <section className="rounded-2xl border border-border bg-card p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h3 className="text-lg font-extrabold">Suas conquistas</h3>
                    <Dialog open={achievementDialogOpen} onOpenChange={setAchievementDialogOpen}>
                      <DialogTrigger asChild>
                        <Button variant="outline" className="h-11"><Plus className="mr-1 h-4 w-4" aria-hidden /> Registrar</Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader><DialogTitle className="font-display text-3xl font-normal">Registrar conquista</DialogTitle></DialogHeader>
                        <div className="space-y-3">
                          <div><Label htmlFor="ach">O que você conquistou?</Label><Input id="ach" value={achievementTitle} onChange={(e) => setAchievementTitle(e.target.value)} placeholder="Ex.: Terminei o curso de React" /></div>
                          <div className="flex gap-2">
                            <Button onClick={() => addAchievement("daily")} className="h-11 flex-1" disabled={!achievementTitle.trim()}>Do dia</Button>
                            <Button onClick={() => addAchievement("weekly")} className="h-11 flex-1" variant="secondary" disabled={!achievementTitle.trim()}>Da semana</Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                  {[...dailyAchievements, ...weeklyAchievements].length === 0 ? (
                    <p className="italic text-muted-foreground">Nenhuma conquista registrada ainda.</p>
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {[...dailyAchievements, ...weeklyAchievements].map((a) => (
                        <li key={a.id} className="flex items-center gap-3 rounded-xl bg-background/60 p-3">
                          <Trophy className="h-5 w-5 shrink-0 text-primary" aria-hidden />
                          <div className="min-w-0">
                            <p className="font-bold">{a.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {a.achievement_type === "weekly" ? `Semana ${a.week_number} · ` : ""}{format(new Date(a.achievement_date + "T00:00:00"), "dd/MM/yyyy")}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </>
          )}

          {aba === "diario" && <div className="mt-6"><ActivityLogTab /></div>}

          {aba === "perfil" && profile && (
            <div className="mt-6"><ProfileTab profile={profile} isPremium={isPremium} onProfileUpdate={fetchData} /></div>
          )}
        </motion.div>
      </AnimatePresence>
    </AppShell>
  );
}
