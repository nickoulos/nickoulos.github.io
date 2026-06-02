"use client";

import { useEffect, useState } from "react";

/** A little pet that hops to a new spot every few seconds while idle. */
export function DesktopPet() {
  const [pos, setPos] = useState({ x: 40, y: 60 });

  useEffect(() => {
    const move = () => {
      const x = 20 + Math.floor(Math.random() * 60);
      const y = 20 + Math.floor(Math.random() * 60);
      setPos({ x, y });
    };
    const t = window.setInterval(move, 2500);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div
      className="absolute text-3xl pointer-events-none transition-all duration-700 z-[500]"
      style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
      aria-hidden
    >
      🐾
    </div>
  );
}
