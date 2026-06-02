"use client";

import {
  createContext, useContext, useState, useCallback, useEffect, type ReactNode,
} from "react";
import {
  initialSecretsState, triggerSecret, secretCount, type SecretsState, type SecretDef,
} from "./secrets";

const KEY = "retro-os.secrets.v1";

interface SecretsApi {
  count: number;
  total: number;
  lastPopup: SecretDef | null;
  trigger: (id: string) => void;
  dismissPopup: () => void;
}

const Ctx = createContext<SecretsApi | null>(null);

export function SecretsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SecretsState>(initialSecretsState);
  const [lastPopup, setLastPopup] = useState<SecretDef | null>(null);

  // Load persisted state on mount (client only).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ found: JSON.parse(raw) });
    } catch {
      /* ignore corrupt storage */
    }
  }, []);

  const trigger = useCallback((id: string) => {
    setState((prev) => {
      const r = triggerSecret(prev, id);
      if (r.newlyFound && r.def) {
        setLastPopup(r.def);
        try {
          localStorage.setItem(KEY, JSON.stringify(r.state.found));
        } catch {
          /* ignore */
        }
      }
      return r.state;
    });
  }, []);

  const dismissPopup = useCallback(() => setLastPopup(null), []);

  return (
    <Ctx.Provider
      value={{
        count: secretCount(state),
        total: 4,
        lastPopup,
        trigger,
        dismissPopup,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useSecrets(): SecretsApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSecrets must be used within SecretsProvider");
  return ctx;
}
