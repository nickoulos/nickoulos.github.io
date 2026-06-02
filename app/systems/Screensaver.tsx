"use client";

import { useEffect, useRef, useState } from "react";

/** Full-screen bouncing-logo screensaver overlay. */
export function Screensaver() {
  const [pos, setPos] = useState({ x: 20, y: 20 });
  const vel = useRef({ vx: 0.25, vy: 0.18 });

  useEffect(() => {
    let raf = 0;
    const step = () => {
      setPos((p) => {
        let { x, y } = p;
        const v = vel.current;
        x += v.vx;
        y += v.vy;
        if (x < 0 || x > 90) v.vx *= -1;
        if (y < 0 || y > 85) v.vy *= -1;
        return { x: Math.max(0, Math.min(90, x)), y: Math.max(0, Math.min(85, y)) };
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="absolute inset-0 bg-black z-[2000] overflow-hidden">
      <div
        className="absolute text-2xl font-bold text-[#33ff66]"
        style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
      >
NIKOS KOULOS
      </div>
    </div>
  );
}
