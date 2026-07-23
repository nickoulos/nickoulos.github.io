"use client";

import { useWindows } from "./WindowManager";
import { useSoundSafe } from "../systems/useSound";
import { useSecrets } from "../systems/useSecrets";
import { useIsMobile } from "../systems/useIsMobile";
import { TASKBAR_HEIGHT, TASKBAR_HEIGHT_MOBILE } from "./constants";
import { DESKTOP_APPS } from "./registry";

export function StartMenu({ onClose }: { onClose: () => void }) {
  const { open } = useWindows();
  const { play } = useSoundSafe();
  const { trigger } = useSecrets();
  const isMobile = useIsMobile();

  const itemClass = `w-full text-left text-black hover:bg-[#000080] hover:text-white ${
    isMobile ? "px-3 py-2" : "px-2 py-1"
  }`;

  return (
    <div
      className={`bevel-out absolute left-0 bg-[var(--color-win-gray)] z-[9999] flex ${
        isMobile ? "w-[70vw] max-w-[280px]" : "w-52"
      }`}
      style={{ bottom: isMobile ? TASKBAR_HEIGHT_MOBILE : TASKBAR_HEIGHT }}
      onMouseLeave={onClose}
    >
      <div
        className="w-6 shrink-0"
        style={{ background: "linear-gradient(#000080,#1084d0)" }}
      />
      <ul className="list-none m-0 p-1 flex-1 flex flex-col gap-0.5">
        {DESKTOP_APPS.map((a) => (
          <li key={a.appId}>
            <button
              className={itemClass}
              onClick={() => { play("open"); open(a.appId, a.label); onClose(); }}
            >
              {a.icon} {a.label}
            </button>
          </li>
        ))}
        <li className="border-t border-[var(--color-win-gray-dark)] mt-1 pt-1">
          <button
            className={itemClass}
            onClick={() => { trigger("start-credits"); onClose(); }}
          >
            ⓘ Credits
          </button>
        </li>
      </ul>
    </div>
  );
}
