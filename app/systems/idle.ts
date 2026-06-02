export const PET_AFTER_MS = 12_000;
export const SAVER_AFTER_MS = 45_000;

export type IdlePhase = "active" | "pet" | "screensaver";

/** Pure mapping from "ms since last input" to a phase. */
export function idlePhase(idleMs: number): IdlePhase {
  if (idleMs >= SAVER_AFTER_MS) return "screensaver";
  if (idleMs >= PET_AFTER_MS) return "pet";
  return "active";
}
