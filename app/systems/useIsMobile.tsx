"use client";

import { useEffect, useState } from "react";
import { isMobileWidth } from "./mobile";

/**
 * True when the viewport is in mobile/touch range (<= MOBILE_MAX_WIDTH).
 * SSR-safe: returns false during server render / first paint, then updates on
 * mount and on every resize. Desktop (>640px) rendering is unaffected.
 */
export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const update = () => setIsMobile(isMobileWidth(window.innerWidth));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return isMobile;
}
