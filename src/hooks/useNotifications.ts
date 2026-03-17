import { useEffect, useRef, useCallback } from "react";

interface TaskReminder {
  id: string;
  title: string;
  scheduled_date: string;
  scheduled_time: string | null;
}

export function useNotifications() {
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const requestPermission = useCallback(async () => {
    if (!("Notification" in window)) {
      return "unsupported" as const;
    }
    if (Notification.permission === "granted") return "granted" as const;
    if (Notification.permission === "denied") return "denied" as const;
    const result = await Notification.requestPermission();
    return result as "granted" | "denied" | "default";
  }, []);

  const scheduleReminders = useCallback((tasks: TaskReminder[]) => {
    // Clear old timers
    timersRef.current.forEach((timer) => clearTimeout(timer));
    timersRef.current.clear();

    if (Notification.permission !== "granted") return;

    const now = Date.now();

    tasks.forEach((task) => {
      if (!task.scheduled_time) return;

      const [hours, minutes] = task.scheduled_time.split(":").map(Number);
      const taskDate = new Date(task.scheduled_date + "T00:00:00");
      taskDate.setHours(hours, minutes, 0, 0);

      // 15 minutes before
      const reminderTime = taskDate.getTime() - 15 * 60 * 1000;
      const delay = reminderTime - now;

      if (delay > 0 && delay < 24 * 60 * 60 * 1000) {
        const timer = setTimeout(() => {
          new Notification("⚓ Manual de Bordo", {
            body: `Em 15 min: ${task.title}`,
            icon: "/favicon.ico",
            tag: task.id,
          });
        }, delay);
        timersRef.current.set(task.id + "-15", timer);
      }

      // At task time
      const atTimeDelay = taskDate.getTime() - now;
      if (atTimeDelay > 0 && atTimeDelay < 24 * 60 * 60 * 1000) {
        const timer = setTimeout(() => {
          new Notification("🏴‍☠️ Hora da tarefa!", {
            body: task.title,
            icon: "/favicon.ico",
            tag: task.id + "-now",
          });
        }, atTimeDelay);
        timersRef.current.set(task.id + "-now", timer);
      }
    });
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((timer) => clearTimeout(timer));
    };
  }, []);

  return { requestPermission, scheduleReminders, permission: typeof Notification !== "undefined" ? Notification.permission : "unsupported" };
}
