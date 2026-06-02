"use client";

import { useWindows } from "./WindowManager";
import { useSoundSafe } from "../systems/useSound";
import { useSecrets } from "../systems/useSecrets";
import { DESKTOP_APPS } from "./registry";

export function StartMenu({ onClose }: { onClose: () => void }) {
  const { open } = useWindows();
  const { play } = useSoundSafe();
  const { trigger } = useSecrets();

  return (
    <div
      className="bevel-out absolute bottom-[30px] left-0 w-52 bg-[var(--color-win-gray)] z-[9999] flex"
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
              className="w-full text-left px-2 py-1 text-black hover:bg-[#000080] hover:text-white"
              onClick={() => { play("open"); open(a.appId, a.label); onClose(); }}
            >
              {a.icon} {a.label}
            </button>
          </li>
        ))}
        <li className="border-t border-[var(--color-win-gray-dark)] mt-1 pt-1">
          <button
            className="w-full text-left px-2 py-1 text-black hover:bg-[#000080] hover:text-white"
            onClick={() => { trigger("start-credits"); onClose(); }}
          >
            ⓘ Credits
          </button>
        </li>
      </ul>
    </div>
  );
}
