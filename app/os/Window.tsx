"use client";

import { useRef, type ReactNode, type PointerEvent } from "react";
import { useWindows } from "./WindowManager";
import { useSoundSafe } from "../systems/useSound";
import { useIsMobile } from "../systems/useIsMobile";
import { TASKBAR_HEIGHT, TASKBAR_HEIGHT_MOBILE } from "./constants";
import type { WindowRecord } from "./types";

export function Window({ win, children }: { win: WindowRecord; children: ReactNode }) {
  const { focus, close, minimize, toggleMaximize, move } = useWindows();
  const { play } = useSoundSafe();
  const isMobile = useIsMobile();
  const drag = useRef<{ dx: number; dy: number } | null>(null);

  if (win.mode === "minimized") return null;

  // On mobile every window is full-screen; on desktop honour the maximized flag.
  const fullScreen = isMobile || win.mode === "maximized";
  const draggable = !fullScreen;
  const taskbarH = isMobile ? TASKBAR_HEIGHT_MOBILE : TASKBAR_HEIGHT;

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggable) return;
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

  const style: React.CSSProperties = fullScreen
    ? { left: 0, top: 0, width: "100%", height: `calc(100% - ${taskbarH}px)`, zIndex: win.z }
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
        style={{
          background: "linear-gradient(90deg,#000080,#1084d0)",
          cursor: draggable ? "move" : "default",
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onDoubleClick={() => { if (!isMobile) toggleMaximize(win.id); }}
      >
        <span className="truncate pl-1">{win.title}</span>
        <span className={isMobile ? "flex gap-1" : "flex gap-0.5"}>
          <TitleButton label="_" big={isMobile} onClick={() => { play("click"); minimize(win.id); }} />
          {!isMobile && (
            <TitleButton label="▢" onClick={() => { play("click"); toggleMaximize(win.id); }} />
          )}
          <TitleButton label="✕" big={isMobile} onClick={() => { play("click"); close(win.id); }} />
        </span>
      </div>
      {/* Body */}
      <div className="bevel-in m-0.5 bg-[var(--color-win-gray)] flex-1 overflow-auto p-2 text-black">
        {children}
      </div>
    </div>
  );
}

function TitleButton({
  label, onClick, big = false,
}: { label: string; onClick: () => void; big?: boolean }) {
  return (
    <button
      className={`bevel-out bg-[var(--color-win-gray)] text-black leading-none flex items-center justify-center ${
        big ? "w-10 h-10 text-[15px]" : "w-4 h-4 text-[10px]"
      }`}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
    >
      {label}
    </button>
  );
}
