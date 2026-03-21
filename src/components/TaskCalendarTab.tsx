import { useState } from "react";
import { motion } from "framer-motion";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, getDay, isBefore, startOfDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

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

const CHAR_POOL = [luffy, zoro, nami, sanji, robin, chopper, franky, brook, jinbe, usopp];
function getCharImg(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) { h = ((h << 5) - h) + id.charCodeAt(i); h |= 0; }
  return CHAR_POOL[Math.abs(h) % CHAR_POOL.length];
}

interface Task {
  id: string;
  title: string;
  description: string | null;
  scheduled_date: string;
  scheduled_time: string | null;
  is_completed: boolean;
  is_ai_generated: boolean;
}

interface TaskCalendarTabProps {
  tasks: Task[];
  allTasks: Task[];
}

export default function TaskCalendarTab({ tasks, allTasks }: TaskCalendarTabProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const today = startOfDay(new Date());

  // Pad start with empty cells for proper weekday alignment
  const startPad = getDay(monthStart); // 0=Sun

  const getTasksForDay = (day: Date) =>
    allTasks.filter((t) => isSameDay(new Date(t.scheduled_date + "T00:00:00"), day));

  const getStatusIcon = (t: Task) => {
    if (t.is_completed) return "✅";
    const taskDate = startOfDay(new Date(t.scheduled_date + "T00:00:00"));
    if (isBefore(taskDate, today) && !t.is_completed) return "❌";
    return "⏳";
  };

  const getStatusColor = (t: Task) => {
    if (t.is_completed) return "border-l-green-500 bg-green-500/10";
    const taskDate = startOfDay(new Date(t.scheduled_date + "T00:00:00"));
    if (isBefore(taskDate, today)) return "border-l-red-500 bg-red-500/10";
    return "border-l-yellow-500 bg-yellow-500/10";
  };

  const prevMonth = () => setCurrentMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));

  const dayTasks = selectedDate ? getTasksForDay(selectedDate) : [];

  return (
    <div className="space-y-4">
      {/* Month nav */}
      <div className="flex items-center justify-between bg-card/80 backdrop-blur-sm rounded-xl border border-border p-3">
        <Button variant="ghost" size="icon" onClick={prevMonth}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="font-display text-sm tracking-wide text-foreground capitalize">
          {format(currentMonth, "MMMM yyyy", { locale: ptBR })}
        </span>
        <Button variant="ghost" size="icon" onClick={nextMonth}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Calendar grid */}
      <div className="bg-card/80 backdrop-blur-sm rounded-xl border border-border p-3">
        <div className="grid grid-cols-7 gap-1 mb-2">
          {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((d) => (
            <div key={d} className="text-center text-xs font-medium text-muted-foreground py-1">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: startPad }).map((_, i) => (
            <div key={`pad-${i}`} />
          ))}
          {daysInMonth.map((day) => {
            const dt = getTasksForDay(day);
            const isToday = isSameDay(day, today);
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const hasCompleted = dt.some((t) => t.is_completed);
            const hasExpired = dt.some((t) => !t.is_completed && isBefore(startOfDay(new Date(t.scheduled_date + "T00:00:00")), today));
            const hasPending = dt.some((t) => !t.is_completed && !isBefore(startOfDay(new Date(t.scheduled_date + "T00:00:00")), today));

            return (
              <motion.button
                key={day.toISOString()}
                className={`relative aspect-square rounded-lg text-xs flex flex-col items-center justify-center gap-0.5 transition-all duration-200 cursor-pointer
                  ${isSelected ? "ring-2 ring-primary bg-primary/15" : "hover:bg-accent"}
                  ${isToday ? "font-bold text-primary" : "text-foreground"}`}
                onClick={() => setSelectedDate(day)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <span>{format(day, "d")}</span>
                {dt.length > 0 && (
                  <div className="flex gap-0.5">
                    {hasCompleted && <span className="w-1.5 h-1.5 rounded-full bg-green-500" />}
                    {hasPending && <span className="w-1.5 h-1.5 rounded-full bg-yellow-500" />}
                    {hasExpired && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Selected day tasks */}
      {selectedDate && (
        <motion.div
          className="space-y-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="font-display text-sm tracking-wide text-foreground">
            {format(selectedDate, "EEEE, dd/MM", { locale: ptBR })} — {dayTasks.length} tarefa(s)
          </p>
          {dayTasks.length === 0 ? (
            <p className="text-xs text-muted-foreground italic bg-card/80 rounded-xl p-4 border border-border">
              Nenhuma tarefa neste dia
            </p>
          ) : (
            dayTasks.map((task, i) => (
              <motion.div
                key={task.id}
                className={`rounded-2xl border-l-4 ${getStatusColor(task)} bg-card/80 backdrop-blur-sm border border-border p-3 shadow-md`}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                style={{ transform: "perspective(600px) rotateX(1deg)" }}
              >
                <div className="flex items-center gap-2">
                  <span className="text-base">{getStatusIcon(task)}</span>
                  <img src={getCharImg(task.id)} alt="" className="w-5 h-5 rounded-full" />
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${task.is_completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
                      {task.title} {task.is_ai_generated && "⚓"}
                    </p>
                    {task.description && <p className="text-xs text-muted-foreground">{task.description}</p>}
                  </div>
                  {task.scheduled_time && (
                    <span className="text-xs text-muted-foreground">{task.scheduled_time.slice(0, 5)}</span>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </motion.div>
      )}
    </div>
  );
}
