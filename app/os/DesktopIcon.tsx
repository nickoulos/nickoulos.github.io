"use client";

import { useState } from "react";
import { useIsMobile } from "../systems/useIsMobile";

export function DesktopIcon({
  icon, label, onOpen,
}: { icon: string; label: string; onOpen: () => void }) {
  const [sel, setSel] = useState(false);
  const isMobile = useIsMobile();

  return (
    <button
      className={`flex flex-col items-center gap-1 bg-transparent ${
        isMobile ? "w-full p-2" : "w-16 p-1"
      }`}
      onClick={() => { if (isMobile) onOpen(); else setSel(true); }}
      onBlur={() => setSel(false)}
      onDoubleClick={() => { if (!isMobile) onOpen(); }}
    >
      <span className={`drop-shadow-[1px_1px_0_rgba(0,0,0,0.6)] ${isMobile ? "text-4xl" : "text-3xl"}`}>
        {icon}
      </span>
      <span
        className="text-[10px] text-white text-center px-0.5"
        style={sel ? { background: "#000080", outline: "1px dotted #fff" } : undefined}
      >
        {label}
      </span>
    </button>
  );
}
