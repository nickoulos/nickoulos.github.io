"use client";

import type { ReactNode } from "react";
import { useSecrets } from "../systems/useSecrets";

export function CrtFrame({ children }: { children: ReactNode }) {
  const { trigger } = useSecrets();

  return (
    <div className="w-screen h-screen flex items-center justify-center bg-[#2a2620] p-4">
      {/* Monitor shell */}
      <div
        className="relative rounded-[18px] p-5 pb-10"
        style={{
          background: "linear-gradient(#d8cfb0,#bdb393)",
          boxShadow: "0 18px 40px rgba(0,0,0,.6), inset 0 2px 4px rgba(255,255,255,.5)",
          width: "min(96vw, 1100px)",
          height: "min(92vh, 760px)",
        }}
      >
        {/* Glass screen */}
        <div
          className="relative w-full h-full overflow-hidden"
          style={{ borderRadius: "26px / 20px", boxShadow: "inset 0 0 40px rgba(0,0,0,.7)" }}
        >
          {children}
          {/* CRT overlays (non-interactive) */}
          <div className="crt-scanlines absolute inset-0 pointer-events-none z-[9000]" />
          <div className="crt-flicker absolute inset-0 bg-white pointer-events-none z-[9001]" />
          <div
            className="absolute inset-0 pointer-events-none z-[9002]"
            style={{ boxShadow: "inset 0 0 120px rgba(0,0,0,.55)" }}
          />
        </div>

        {/* Brand + power LED (brand is a secret trigger) */}
        <div className="absolute bottom-2 left-0 right-0 flex items-center justify-center gap-3 text-[11px] font-bold tracking-widest text-[#6b6248]">
          <button className="bg-transparent text-[#6b6248]" onClick={() => trigger("monitor-brand")}>
            ◖ KOULOS·OS ◗
          </button>
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#33ff00]" style={{ boxShadow: "0 0 6px #33ff00" }} />
        </div>
      </div>
    </div>
  );
}
