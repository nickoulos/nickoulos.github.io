"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import { playSfx, type Sfx } from "./sound";

interface SoundApi {
  muted: boolean;
  toggleMuted: () => void;
  play: (name: Sfx) => void;
}

const Ctx = createContext<SoundApi | null>(null);

export function SoundProvider({ children }: { children: ReactNode }) {
  const [muted, setMuted] = useState(true); // muted by default

  const play = useCallback((name: Sfx) => playSfx(name, muted), [muted]);
  const toggleMuted = useCallback(() => setMuted((m) => !m), []);

  return <Ctx.Provider value={{ muted, toggleMuted, play }}>{children}</Ctx.Provider>;
}

export function useSoundSafe(): SoundApi {
  return (
    useContext(Ctx) ?? { muted: true, toggleMuted: () => {}, play: () => {} }
  );
}
