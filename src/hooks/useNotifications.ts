import { useEffect, useCallback } from "react";

export function useNotifications() {
  const requestPermission = useCallback(async () => {
    if (!("Notification" in window)) return false;
    if (Notification.permission === "granted") return true;
    if (Notification.permission === "denied") return false;
    const result = await Notification.requestPermission();
    return result === "granted";
  }, []);

  const sendNotification = useCallback((title: string, body: string) => {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    new Notification(title, {
      body,
      icon: "/placeholder.svg",
      badge: "/placeholder.svg",
      tag: "pending-tasks",
    });
  }, []);

  const checkPendingTasks = useCallback((pendingCount: number) => {
    if (pendingCount > 0) {
      sendNotification(
        "🏴‍☠️ Tarefas Pendentes!",
        `Você tem ${pendingCount} tarefa${pendingCount > 1 ? "s" : ""} pendente${pendingCount > 1 ? "s" : ""} hoje. Não deixe o navio afundar!`
      );
    }
  }, [sendNotification]);

  // Request permission on mount
  useEffect(() => {
    requestPermission();
  }, [requestPermission]);

  return { requestPermission, sendNotification, checkPendingTasks };
}
