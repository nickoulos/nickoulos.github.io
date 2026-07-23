"use client";

import { useState } from "react";
import { useWindows } from "./WindowManager";
import { useSoundSafe } from "../systems/useSound";
import { useIsMobile } from "../systems/useIsMobile";
import { TASKBAR_HEIGHT, TASKBAR_HEIGHT_MOBILE } from "./constants";
import { StartMenu } from "./StartMenu";
import { Tray } from "./Tray";

export function Taskbar() {
  const { state, restore, minimize, focus } = useWindows();
  const { play } = useSoundSafe();
  const isMobile = useIsMobile();
  const [startOpen, setStartOpen] = useState(false);

  const height = isMobile ? TASKBAR_HEIGHT_MOBILE : TASKBAR_HEIGHT;

  return (
    <div
      className="absolute bottom-0 left-0 right-0 bevel-out bg-[var(--color-win-gray)] flex items-center gap-1 px-1 z-[9998]"
      style={{ height }}
    >
      <button
        className={`bevel-out bg-[var(--color-win-gray)] font-bold text-black ${
          isMobile ? "px-3 py-2" : "px-2 py-0.5"
        }`}
        onClick={() => { play("click"); setStartOpen((o) => !o); }}
      >
        ⊞ Start
      </button>
      {startOpen && <StartMenu onClose={() => setStartOpen(false)} />}

      <div className="flex gap-1 flex-1 overflow-hidden">
        {state.windows.map((w) => (
          <button
            key={w.id}
            className={`text-black truncate bg-[var(--color-win-gray)] ${
              w.mode === "minimized" ? "bevel-out" : "bevel-in"
            } ${
              isMobile
                ? "px-2 py-2 text-[12px] flex-1 min-w-0"
                : "px-2 py-0.5 text-[11px] max-w-[140px]"
            }`}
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
