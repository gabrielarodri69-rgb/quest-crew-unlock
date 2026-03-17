import { useState, useCallback } from "react";
import { CustomQuest } from "@/components/AddQuestDialog";

const CUSTOM_KEY = "onepiece-custom-quests";
const CUSTOM_DONE_KEY = "onepiece-custom-done";

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function useCustomQuests() {
  const [customQuests, setCustomQuests] = useState<CustomQuest[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [completedCustom, setCompletedCustom] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_DONE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.date === getTodayKey()) {
          return new Set(parsed.completed);
        }
      }
    } catch {}
    return new Set<string>();
  });

  const saveQuests = (quests: CustomQuest[]) => {
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(quests));
  };

  const saveDone = (done: Set<string>) => {
    localStorage.setItem(
      CUSTOM_DONE_KEY,
      JSON.stringify({ date: getTodayKey(), completed: Array.from(done) })
    );
  };

  const addQuest = useCallback((quest: CustomQuest) => {
    setCustomQuests((prev) => {
      const next = [...prev, quest];
      saveQuests(next);
      return next;
    });
  }, []);

  const removeQuest = useCallback((id: string) => {
    setCustomQuests((prev) => {
      const next = prev.filter((q) => q.id !== id);
      saveQuests(next);
      return next;
    });
    setCompletedCustom((prev) => {
      const next = new Set(prev);
      next.delete(id);
      saveDone(next);
      return next;
    });
  }, []);

  const toggleCustom = useCallback((id: string) => {
    setCompletedCustom((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      saveDone(next);
      return next;
    });
  }, []);

  return { customQuests, completedCustom, addQuest, removeQuest, toggleCustom };
}
