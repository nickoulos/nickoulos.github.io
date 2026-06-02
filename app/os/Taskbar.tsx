"use client";

import { useState } from "react";
import { useWindows } from "./WindowManager";
import { useSoundSafe } from "../systems/useSound";
import { StartMenu } from "./StartMenu";
import { Tray } from "./Tray";

export function Taskbar() {
  const { state, restore, minimize, focus } = useWindows();
  const { play } = useSoundSafe();
  const [startOpen, setStartOpen] = useState(false);

  return (
    <div className="absolute bottom-0 left-0 right-0 h-[30px] bevel-out bg-[var(--color-win-gray)] flex items-center gap-1 px-1 z-[9998]">
      <button
        className="bevel-out bg-[var(--color-win-gray)] font-bold px-2 py-0.5 text-black"
        onClick={() => { play("click"); setStartOpen((o) => !o); }}
      >
        ⊞ Start
      </button>
      {startOpen && <StartMenu onClose={() => setStartOpen(false)} />}

      <div className="flex gap-1 flex-1 overflow-hidden">
        {state.windows.map((w) => (
          <button
            key={w.id}
            className={`px-2 py-0.5 text-black text-[11px] truncate max-w-[140px] ${
              w.mode === "minimized" ? "bevel-out" : "bevel-in"
            } bg-[var(--color-win-gray)]`}
            onClick={() => {
              play("click");
              if (w.mode === "minimized") restore(w.id);
              else minimize(w.id);
              focus(w.id);
            }}
          >
            {w.title}
          </button>
        ))}
      </div>

      <Tray />
    </div>
  );
}
