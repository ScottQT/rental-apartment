"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type WorkspaceHeaderState = {
  title: string;
  right?: ReactNode;
  showBack?: boolean;
  onBack?: () => void;
};

type Ctx = {
  header: WorkspaceHeaderState | null;
  setHeader: (next: WorkspaceHeaderState | null) => void;
};

const WorkspaceHeaderContext = createContext<Ctx | null>(null);

export function WorkspaceHeaderProvider({ children }: { children: ReactNode }) {
  const [header, setHeaderState] = useState<WorkspaceHeaderState | null>(null);
  const setHeader = useCallback((next: WorkspaceHeaderState | null) => {
    setHeaderState(next);
  }, []);

  const value = useMemo(() => ({ header, setHeader }), [header, setHeader]);
  return <WorkspaceHeaderContext.Provider value={value}>{children}</WorkspaceHeaderContext.Provider>;
}

export function useWorkspaceHeader(): WorkspaceHeaderState | null {
  const ctx = useContext(WorkspaceHeaderContext);
  return ctx?.header ?? null;
}

export function useWorkspaceHeaderSetter() {
  const ctx = useContext(WorkspaceHeaderContext);
  if (!ctx) {
    throw new Error("useWorkspaceHeaderSetter must be used within WorkspaceHeaderProvider");
  }
  return ctx.setHeader;
}
