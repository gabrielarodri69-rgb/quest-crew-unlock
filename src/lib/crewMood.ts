import { createContext, useContext } from "react";
import type { CrewId } from "@/data/crew";

/**
 * Humor da tripulação, decidido pelo mar (useVoyage) e lido por qualquer retrato.
 * - calm: tudo certo
 * - angry: você voltou a vacilar nos últimos dias
 * - worried: Maré negra, algo ruim se aproxima
 * - ghost: Maldição, a tripulação morreu e só volta com os baús de almas
 */
export type Mood = "calm" | "angry" | "worried" | "ghost";

export interface CrewState {
  mood: Mood;
  /** Tripulantes cuja alma já saiu do baú (deixam de ser fantasma) */
  freed: CrewId[];
  /** Dias perfeitos seguidos na tentativa de resgate (0 a 7) */
  chests: number;
  /** Último dia da semana perfeita que quebrou a maldição, se houve */
  redeemedAt: string | null;
  /** Quebrou a maldição há pouco (mostra a volta da tripulação) */
  recentlyRedeemed: boolean;
  /** Vacilou depois de ter sido resgatado */
  relapse: boolean;
}

export const CALM: CrewState = { mood: "calm", freed: [], chests: 0, redeemedAt: null, recentlyRedeemed: false, relapse: false };

export const CrewMoodContext = createContext<CrewState>(CALM);

export function moodOf(state: CrewState, id?: CrewId | null): Mood {
  if (state.mood === "ghost" && id && state.freed.includes(id)) return "calm";
  return state.mood;
}

export function useCrewState() {
  return useContext(CrewMoodContext);
}

export function useCrewMood(id?: CrewId | null): Mood {
  return moodOf(useContext(CrewMoodContext), id);
}
