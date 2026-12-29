"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { Moon, Sun } from "lucide-react";
import { isDemoMode } from "@/lib/demo";
import { supabase } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export type WorkTheme = "light" | "dark";

const STORAGE_KEY = "vivo-work-theme";
const listeners = new Set<() => void>();

type WorkThemeValue = {
  theme: WorkTheme;
  setTheme: (theme: WorkTheme) => void;
  toggleTheme: () => void;
};

const WorkThemeContext = createContext<WorkThemeValue | null>(null);

function readStoredTheme(): WorkTheme {
  if (typeof window === "undefined") return "dark";
  return window.localStorage.getItem(STORAGE_KEY) === "light" ? "light" : "dark";
}

function applyTheme(theme: WorkTheme) {
  document.documentElement.dataset.workTheme = theme;
  document.documentElement.style.colorScheme = theme;
}

function emitTheme() {
  listeners.forEach((listener) => listener());
}

function subscribeTheme(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function writeTheme(theme: WorkTheme) {
  window.localStorage.setItem(STORAGE_KEY, theme);
  applyTheme(theme);
  emitTheme();
}

export function WorkThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(subscribeTheme, readStoredTheme, () => "dark" as const);

  useEffect(() => {
    applyTheme(readStoredTheme());
    if (isDemoMode()) {
      return () => {
        delete document.documentElement.dataset.workTheme;
        document.documentElement.style.colorScheme = "dark";
      };
    }
    let cancelled = false;
    void supabase.rpc("my_work_theme").then(({ data }) => {
      if (cancelled || (data !== "light" && data !== "dark")) return;
      writeTheme(data);
    });
    return () => {
      cancelled = true;
      delete document.documentElement.dataset.workTheme;
      document.documentElement.style.colorScheme = "dark";
    };
  }, []);

  const value = useMemo<WorkThemeValue>(() => {
    function setTheme(next: WorkTheme) {
      writeTheme(next);
      if (!isDemoMode()) void supabase.rpc("set_my_work_theme", { p_theme: next });
    }
    return {
      theme,
      setTheme,
      toggleTheme: () => setTheme(theme === "dark" ? "light" : "dark"),
    };
  }, [theme]);

  return <WorkThemeContext.Provider value={value}>{children}</WorkThemeContext.Provider>;
}

export function useWorkTheme() {
  return useContext(WorkThemeContext);
}

export function ThemeToggle({ className }: { className?: string }) {
  const work = useWorkTheme();
  if (!work) return null;
  const light = work.theme === "light";
  return (
    <button
      type="button"
      onClick={work.toggleTheme}
      aria-label={light ? "Usar tema oscuro" : "Usar tema claro"}
      title={light ? "Tema oscuro" : "Tema claro"}
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center border border-border text-foreground transition-colors hover:border-primary hover:text-primary",
        className,
      )}
    >
      {light ? <Moon className="size-4" strokeWidth={1.5} /> : <Sun className="size-4" strokeWidth={1.5} />}
    </button>
  );
}

export function ThemeMenuItem() {
  const work = useWorkTheme();
  if (!work) return null;
  const light = work.theme === "light";
  return (
    <button
      type="button"
      onClick={work.toggleTheme}
      className="flex w-full cursor-pointer items-center gap-2 px-2 py-2 text-left text-sm text-foreground hover:bg-accent"
    >
      {light ? <Moon className="size-4" strokeWidth={1.5} /> : <Sun className="size-4" strokeWidth={1.5} />}
      {light ? "Tema oscuro" : "Tema claro"}
    </button>
  );
}
