"use client";

import { useRef, type ReactNode, type PointerEvent } from "react";
import { useWindows } from "./WindowManager";
import { useSoundSafe } from "../systems/useSound";
import type { WindowRecord } from "./types";

export function Window({ win, children }: { win: WindowRecord; children: ReactNode }) {
  const { focus, close, minimize, toggleMaximize, move } = useWindows();
  const { play } = useSoundSafe();
  const drag = useRef<{ dx: number; dy: number } | null>(null);

  if (win.mode === "minimized") return null;

  const maximized = win.mode === "maximized";

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (maximized) return;
    focus(win.id);
    drag.current = { dx: e.clientX - win.x, dy: e.clientY - win.y };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    move(win.id, e.clientX - drag.current.dx, e.clientY - drag.current.dy);
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  const style: React.CSSProperties = maximized
    ? { left: 0, top: 0, width: "100%", height: "calc(100% - 30px)", zIndex: win.z }
    : { left: win.x, top: win.y, width: 420, zIndex: win.z };

  return (
    <div
      className="bevel-out absolute bg-[var(--color-win-gray)] flex flex-col"
      style={style}
      onMouseDown={() => focus(win.id)}
    >
      {/* Title bar */}
      <div
        className="flex items-center justify-between px-1 py-0.5 text-white font-bold select-none"
        style={{ background: "linear-gradient(90deg,#000080,#1084d0)", cursor: maximized ? "default" : "move" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onDoubleClick={() => toggleMaximize(win.id)}
      >
        <span className="truncate pl-1">{win.title}</span>
        <span className="flex gap-0.5">
          <TitleButton label="_" onClick={() => { play("click"); minimize(win.id); }} />
          <TitleButton label="▢" onClick={() => { play("click"); toggleMaximize(win.id); }} />
          <TitleButton label="✕" onClick={() => { play("click"); close(win.id); }} />
        </span>
      </div>
      {/* Body */}
      <div className="bevel-in m-0.5 bg-[var(--color-win-gray)] flex-1 overflow-auto p-2 text-black">
        {children}
      </div>
    </div>
  );
}

function TitleButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      className="bevel-out bg-[var(--color-win-gray)] text-black w-4 h-4 leading-none text-[10px] flex items-center justify-center"
      onClick={(e) => { e.stopPropagation(); onClick(); }}
    >
      {label}
    </button>
  );
}
