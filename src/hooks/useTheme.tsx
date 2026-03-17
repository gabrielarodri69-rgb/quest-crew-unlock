import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface ThemeConfig {
  id: string;
  name: string;
  label: string;
  colors: {
    background: string;
    foreground: string;
    card: string;
    cardForeground: string;
    primary: string;
    primaryForeground: string;
    secondary: string;
    muted: string;
    mutedForeground: string;
    accent: string;
    border: string;
  };
  fonts: {
    display: string;
    body: string;
  };
  icons: {
    tasks: string;
    achievements: string;
    daily: string;
    weekly: string;
    ai: string;
    complete: string;
    star: string;
    welcome: string;
  };
  backgroundImage?: string;
}

const THEMES: Record<string, ThemeConfig> = {
  pirate: {
    id: "pirate",
    name: "Pirata",
    label: "🏴‍☠️ Pirata (Padrão)",
    colors: {
      background: "210 40% 98%",
      foreground: "215 28% 17%",
      card: "0 0% 100%",
      cardForeground: "215 28% 17%",
      primary: "217 91% 60%",
      primaryForeground: "0 0% 100%",
      secondary: "210 40% 96%",
      muted: "210 40% 96%",
      mutedForeground: "215 16% 47%",
      accent: "210 40% 96%",
      border: "214 32% 91%",
    },
    fonts: { display: "'Bangers', cursive", body: "'Outfit', sans-serif" },
    icons: { tasks: "📋", achievements: "🏆", daily: "📅", weekly: "📆", ai: "🤖", complete: "✓", star: "⭐", welcome: "👋" },
  },
  neutral: {
    id: "neutral",
    name: "Neutro",
    label: "⚪ Neutro",
    colors: {
      background: "0 0% 98%",
      foreground: "0 0% 12%",
      card: "0 0% 100%",
      cardForeground: "0 0% 12%",
      primary: "0 0% 20%",
      primaryForeground: "0 0% 100%",
      secondary: "0 0% 96%",
      muted: "0 0% 96%",
      mutedForeground: "0 0% 45%",
      accent: "0 0% 94%",
      border: "0 0% 90%",
    },
    fonts: { display: "'Inter', sans-serif", body: "'Inter', sans-serif" },
    icons: { tasks: "☐", achievements: "★", daily: "•", weekly: "◆", ai: "◎", complete: "✓", star: "●", welcome: "—" },
  },
  corporate: {
    id: "corporate",
    name: "Corporativo",
    label: "💼 Corporativo",
    colors: {
      background: "220 20% 97%",
      foreground: "220 30% 15%",
      card: "0 0% 100%",
      cardForeground: "220 30% 15%",
      primary: "220 70% 50%",
      primaryForeground: "0 0% 100%",
      secondary: "220 20% 95%",
      muted: "220 15% 94%",
      mutedForeground: "220 10% 45%",
      accent: "220 20% 93%",
      border: "220 15% 88%",
    },
    fonts: { display: "'Outfit', sans-serif", body: "'Outfit', sans-serif" },
    icons: { tasks: "📊", achievements: "🎯", daily: "📌", weekly: "📈", ai: "⚡", complete: "✔", star: "🔷", welcome: "👔" },
  },
  personal: {
    id: "personal",
    name: "Pessoal",
    label: "🌈 Pessoal",
    colors: {
      background: "280 30% 97%",
      foreground: "280 20% 15%",
      card: "0 0% 100%",
      cardForeground: "280 20% 15%",
      primary: "280 60% 55%",
      primaryForeground: "0 0% 100%",
      secondary: "320 30% 95%",
      muted: "280 15% 94%",
      mutedForeground: "280 10% 45%",
      accent: "320 25% 93%",
      border: "280 15% 88%",
    },
    fonts: { display: "'Bangers', cursive", body: "'Outfit', sans-serif" },
    icons: { tasks: "✨", achievements: "🌟", daily: "🌸", weekly: "🌊", ai: "🧠", complete: "💜", star: "⭐", welcome: "🥰" },
  },
};

interface ThemeContextType {
  theme: ThemeConfig;
  themeId: string;
  setThemeId: (id: string) => void;
  setCustomTheme: (theme: ThemeConfig) => void;
  availableThemes: ThemeConfig[];
}

const ThemeContext = createContext<ThemeContextType>({
  theme: THEMES.pirate,
  themeId: "pirate",
  setThemeId: () => {},
  setCustomTheme: () => {},
  availableThemes: Object.values(THEMES),
});

export function useTheme() {
  return useContext(ThemeContext);
}

function applyTheme(theme: ThemeConfig) {
  const root = document.documentElement;
  root.style.setProperty("--background", theme.colors.background);
  root.style.setProperty("--foreground", theme.colors.foreground);
  root.style.setProperty("--card", theme.colors.card);
  root.style.setProperty("--card-foreground", theme.colors.cardForeground);
  root.style.setProperty("--primary", theme.colors.primary);
  root.style.setProperty("--primary-foreground", theme.colors.primaryForeground);
  root.style.setProperty("--secondary", theme.colors.secondary);
  root.style.setProperty("--muted", theme.colors.muted);
  root.style.setProperty("--muted-foreground", theme.colors.mutedForeground);
  root.style.setProperty("--accent", theme.colors.accent);
  root.style.setProperty("--border", theme.colors.border);
  root.style.setProperty("--input", theme.colors.border);
  root.style.setProperty("--ring", theme.colors.primary);
  root.style.setProperty("--font-display", theme.fonts.display);
  root.style.setProperty("--font-body", theme.fonts.body);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeIdState] = useState<string>(() => {
    try {
      return localStorage.getItem("manual-bordo-theme") || "pirate";
    } catch {
      return "pirate";
    }
  });

  const [customTheme, setCustomThemeState] = useState<ThemeConfig | null>(() => {
    try {
      const raw = localStorage.getItem("manual-bordo-custom-theme");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const theme = themeId === "custom" && customTheme ? customTheme : (THEMES[themeId] || THEMES.pirate);

  const setThemeId = (id: string) => {
    setThemeIdState(id);
    localStorage.setItem("manual-bordo-theme", id);
  };

  const setCustomTheme = (t: ThemeConfig) => {
    setCustomThemeState(t);
    localStorage.setItem("manual-bordo-custom-theme", JSON.stringify(t));
    setThemeId("custom");
  };

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const availableThemes = [
    ...Object.values(THEMES),
    ...(customTheme ? [customTheme] : []),
  ];

  return (
    <ThemeContext.Provider value={{ theme, themeId, setThemeId, setCustomTheme, availableThemes }}>
      {children}
    </ThemeContext.Provider>
  );
}

export { THEMES };
