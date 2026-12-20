import { useCallback, useEffect, useState } from "react";
import { playCoins, playUncheck, playVictory, setSoundEnabled, soundEnabled, startOcean } from "@/lib/sound";

export function useSoundEffects() {
  const playComplete = useCallback(() => playCoins(5), []);
  return { playComplete, playUncheck, playVictory };
}

/**
 * Liga o som do mar no primeiro toque ou tecla (o navegador não deixa tocar antes)
 * e devolve o botão de ligar/desligar.
 */
export function useAmbientSound() {
  const [on, setOn] = useState(soundEnabled);

  useEffect(() => {
    if (!on) return;
    const start = () => startOcean();
    window.addEventListener("pointerdown", start, { once: true });
    window.addEventListener("keydown", start, { once: true });
    return () => {
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
    };
  }, [on]);

  const toggle = useCallback(() => {
    setOn((prev) => {
      setSoundEnabled(!prev);
      return !prev;
    });
  }, []);

  return { on, toggle };
}
