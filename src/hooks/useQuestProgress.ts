import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "onepiece-daily-quest";

interface SavedProgress {
  date: string;
  completed: string[];
}

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function useQuestProgress() {
  const [completed, setCompleted] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: SavedProgress = JSON.parse(raw);
        if (parsed.date === getTodayKey()) {
          return new Set(parsed.completed);
        }
      }
    } catch {}
    return new Set<string>();
  });

  useEffect(() => {
    const data: SavedProgress = {
      date: getTodayKey(),
      completed: Array.from(completed),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [completed]);

  const toggleQuest = useCallback((id: string) => {
    setCompleted((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  return { completed, toggleQuest };
}
