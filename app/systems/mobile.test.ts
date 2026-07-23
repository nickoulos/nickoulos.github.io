import { describe, it, expect } from "vitest";
import { isMobileWidth, MOBILE_MAX_WIDTH } from "./mobile";

describe("isMobileWidth", () => {
  it("is mobile for narrow phone widths", () => {
    expect(isMobileWidth(320)).toBe(true);
    expect(isMobileWidth(375)).toBe(true);
  });

  it("is mobile exactly at the breakpoint (inclusive)", () => {
    expect(isMobileWidth(MOBILE_MAX_WIDTH)).toBe(true);
  });

  it("is not mobile just past the breakpoint", () => {
    expect(isMobileWidth(MOBILE_MAX_WIDTH + 1)).toBe(false);
    expect(isMobileWidth(1024)).toBe(false);
  });
});
