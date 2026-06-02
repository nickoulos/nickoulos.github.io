"use client";

import { useEffect, useState } from "react";
import { useSoundSafe } from "../systems/useSound";
import { useSecrets } from "../systems/useSecrets";

export function Tray() {
  const { muted, toggleMuted } = useSoundSafe();
  const { count, total } = useSecrets();
  const [clock, setClock] = useState("--:--");

  useEffect(() => {
    const fmt = () =>
      new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setClock(fmt());
    const t = window.setInterval(() => setClock(fmt()), 10_000);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div className="bevel-in flex items-center gap-2 px-2 py-0.5 text-black text-[11px] ml-auto">
      <button className="bg-transparent" onClick={toggleMuted} title="Toggle sound">
        {muted ? "🔇" : "🔊"}
      </button>
      <span title="Secrets found">★ {count}/{total}</span>
      <span>{clock}</span>
    </div>
  );
}
