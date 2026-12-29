// Landing-page colour themes. Each theme's CSS tokens live in src/styles.css;
// the active theme is the `data-theme` attribute on <html> ("dark" = no attribute).

export const THEMES = [
  { id: "light", label: "Light", sculptureHex: "#C8452B" },
  { id: "dark", label: "Dark", sculptureHex: "#F0906A" },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

export const DEFAULT_THEME: ThemeId = "light";
export const THEME_KEY = "issam-theme";
const EVENT = "issam-themechange";

export function isThemeId(v: unknown): v is ThemeId {
  return THEMES.some((t) => t.id === v);
}

export function nextTheme(id: ThemeId): ThemeId {
  const i = THEMES.findIndex((t) => t.id === id);
  return THEMES[(i + 1) % THEMES.length]!.id;
}

export function themeInfo(id: ThemeId) {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

/** Browser only: the theme currently applied to <html>. */
export function currentTheme(): ThemeId {
  const v = document.documentElement.dataset["theme"];
  return isThemeId(v) ? v : DEFAULT_THEME;
}

/** Browser only: apply, remember and announce a theme. */
export function setTheme(id: ThemeId) {
  const root = document.documentElement;
  root.dataset["theme"] = id;
  try {
    localStorage.setItem(THEME_KEY, id);
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: id }));
}

/** Browser only: subscribe to theme switches. Returns an unsubscribe function. */
export function onThemeChange(cb: (id: ThemeId) => void) {
  const handler = () => cb(currentTheme());
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}

/** Inline <head> script: applies the saved theme before first paint to avoid a colour flash. */
export const themeInitScript = `try{var t=localStorage.getItem(${JSON.stringify(THEME_KEY)});document.documentElement.dataset.theme=${JSON.stringify(THEMES.map(t=>t.id))}.includes(t)?t:"light"}catch(e){document.documentElement.dataset.theme="light"}`;
