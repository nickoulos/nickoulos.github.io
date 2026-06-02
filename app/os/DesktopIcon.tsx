"use client";

import { useState } from "react";

export function DesktopIcon({
  icon, label, onOpen,
}: { icon: string; label: string; onOpen: () => void }) {
  const [sel, setSel] = useState(false);

  return (
    <button
      className="flex flex-col items-center gap-1 w-16 p-1 bg-transparent"
      onClick={() => setSel(true)}
      onBlur={() => setSel(false)}
      onDoubleClick={onOpen}
    >
      <span className="text-3xl drop-shadow-[1px_1px_0_rgba(0,0,0,0.6)]">{icon}</span>
      <span
        className="text-[10px] text-white text-center px-0.5"
        style={sel ? { background: "#000080", outline: "1px dotted #fff" } : undefined}
      >
        {label}
      </span>
    </button>
  );
}
