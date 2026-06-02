"use client";

import { useSecrets } from "../systems/useSecrets";
import { useSoundSafe } from "../systems/useSound";
import { useEffect } from "react";

export function AchievementPopup() {
  const { lastPopup, dismissPopup } = useSecrets();
  const { play } = useSoundSafe();

  useEffect(() => {
    if (lastPopup) play("error"); // the classic ding
  }, [lastPopup, play]);

  if (!lastPopup) return null;

  return (
    <div className="absolute inset-0 z-[5000] flex items-center justify-center pointer-events-none">
      <div className="bevel-out bg-[var(--color-win-gray)] w-64 pointer-events-auto shadow-[3px_3px_0_rgba(0,0,0,0.4)]">
        <div className="px-1 py-0.5 text-white font-bold text-[11px]" style={{ background: "#000080" }}>
          ★ Secret Found!
        </div>
        <div className="p-3 text-black text-center">
          <p className="m-0 font-bold">{lastPopup.title}</p>
          <p className="m-0 mt-1 text-[11px]">{lastPopup.hint}</p>
          <button
            className="bevel-out bg-[var(--color-win-gray)] px-4 py-1 mt-3 text-black"
            onClick={() => { play("click"); dismissPopup(); }}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
