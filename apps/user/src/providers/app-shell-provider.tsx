"use client";

import * as React from "react";
import { ThemeProvider } from "next-themes";
import type { PaletteId } from "@/lib/theme-palette";
import { PALETTE_IDS, PALETTE_STORAGE_KEY } from "@/lib/theme-palette";

type PaletteContextValue = {
  palette: PaletteId;
  setPalette: (p: PaletteId) => void;
};

const PaletteContext = React.createContext<PaletteContextValue | null>(null);

export function useAppPalette() {
  const ctx = React.useContext(PaletteContext);
  if (!ctx) throw new Error("useAppPalette must be used within AppShellProvider");
  return ctx;
}

function isPaletteId(v: string | null): v is PaletteId {
  return Boolean(v && (PALETTE_IDS as readonly string[]).includes(v));
}

export function AppShellProvider({ children }: { children: React.ReactNode }) {
  const [palette, setPaletteState] = React.useState<PaletteId>("blue");
  const [paletteReady, setPaletteReady] = React.useState(false);

  React.useEffect(() => {
    const raw = localStorage.getItem(PALETTE_STORAGE_KEY);
    if (isPaletteId(raw)) setPaletteState(raw);
    setPaletteReady(true);
  }, []);

  const setPalette = React.useCallback((p: PaletteId) => {
    setPaletteState(p);
    localStorage.setItem(PALETTE_STORAGE_KEY, p);
    document.documentElement.dataset.palette = p;
  }, []);

  React.useEffect(() => {
    if (!paletteReady) return;
    document.documentElement.dataset.palette = palette;
  }, [palette, paletteReady]);

  const paletteValue = React.useMemo(() => ({ palette, setPalette }), [palette, setPalette]);

  const Theme = ThemeProvider as React.ComponentType<
    React.PropsWithChildren<{
      attribute?: string;
      defaultTheme?: string;
      enableSystem?: boolean;
      disableTransitionOnChange?: boolean;
    }>
  >;

  return (
    <Theme attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <PaletteContext.Provider value={paletteValue}>{children}</PaletteContext.Provider>
    </Theme>
  );
}
