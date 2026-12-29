import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

import { currentTheme, DEFAULT_THEME, nextTheme, onThemeChange, setTheme, themeInfo, type ThemeId } from "@/lib/theme";

export function ThemeSwitcher() {
  const [theme, setThemeState] = useState<ThemeId>(DEFAULT_THEME);

  useEffect(() => {
    setThemeState(currentTheme());
    return onThemeChange(setThemeState);
  }, []);

  const next = themeInfo(nextTheme(theme));

  return (
    <button
      type="button"
      onClick={() => setTheme(next.id)}
      aria-label={`Switch to ${next.label.toLowerCase()} theme`}
      className="grid size-10 shrink-0 place-items-center rounded-full border text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
    >
      {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}
