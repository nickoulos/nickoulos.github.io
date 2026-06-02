"use client";

import { createContext, useContext, useReducer, useCallback, type ReactNode } from "react";
import { windowReducer, initialWindowState, type WindowAction } from "./windowReducer";
import type { AppId, WindowState } from "./types";

interface WindowApi {
  state: WindowState;
  open: (appId: AppId, title?: string) => void;
  close: (id: string) => void;
  focus: (id: string) => void;
  move: (id: string, x: number, y: number) => void;
  minimize: (id: string) => void;
  restore: (id: string) => void;
  toggleMaximize: (id: string) => void;
  dispatch: (action: WindowAction) => void;
}

const Ctx = createContext<WindowApi | null>(null);

export function WindowManagerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(windowReducer, initialWindowState);

  const api: WindowApi = {
    state,
    dispatch,
    open: useCallback((appId, title) => dispatch({ type: "open", appId, title }), []),
    close: useCallback((id) => dispatch({ type: "close", id }), []),
    focus: useCallback((id) => dispatch({ type: "focus", id }), []),
    move: useCallback((id, x, y) => dispatch({ type: "move", id, x, y }), []),
    minimize: useCallback((id) => dispatch({ type: "minimize", id }), []),
    restore: useCallback((id) => dispatch({ type: "restore", id }), []),
    toggleMaximize: useCallback((id) => dispatch({ type: "toggleMaximize", id }), []),
  };

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useWindows(): WindowApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useWindows must be used within WindowManagerProvider");
  return ctx;
}
