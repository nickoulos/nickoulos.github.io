"use client";

import { useEffect, useRef, useState } from "react";
import { idlePhase, type IdlePhase, PET_AFTER_MS } from "./idle";

/** Tracks ms since last user input and derives the idle phase. Polls on an interval. */
export function useIdle(): IdlePhase {
  const lastInput = useRef<number>(0);
  const [phase, setPhase] = useState<IdlePhase>("active");

  useEffect(() => {
    lastInput.current = Date.now();

    const reset = () => {
      lastInput.current = Date.now();
    };
    const events = ["mousemove", "mousedown", "keydown", "wheel", "touchstart"];
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));

    const tick = window.setInterval(() => {
      const idleMs = Date.now() - lastInput.current;
      setPhase(idlePhase(idleMs));
    }, Math.min(PET_AFTER_MS, 1000));

    return () => {
      events.forEach((e) => window.removeEventListener(e, reset));
      window.clearInterval(tick);
    };
  }, []);

  return phase;
}
