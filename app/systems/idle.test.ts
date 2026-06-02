import { describe, it, expect } from "vitest";
import { idlePhase, PET_AFTER_MS, SAVER_AFTER_MS } from "./idle";

describe("idlePhase", () => {
  it("is active immediately after input", () => {
    expect(idlePhase(0)).toBe("active");
    expect(idlePhase(PET_AFTER_MS - 1)).toBe("active");
  });

  it("shows pet after the pet threshold", () => {
    expect(idlePhase(PET_AFTER_MS)).toBe("pet");
    expect(idlePhase(SAVER_AFTER_MS - 1)).toBe("pet");
  });

  it("shows screensaver after the saver threshold", () => {
    expect(idlePhase(SAVER_AFTER_MS)).toBe("screensaver");
    expect(idlePhase(SAVER_AFTER_MS + 999999)).toBe("screensaver");
  });
});
