import { describe, it, expect } from "vitest";
import { windowReducer, initialWindowState } from "./windowReducer";
import type { WindowState } from "./types";

function open(state: WindowState, appId: any, title = "T") {
  return windowReducer(state, { type: "open", appId, title });
}

describe("windowReducer", () => {
  it("opens a window with a unique id and front z", () => {
    const s = open(initialWindowState, "about", "About.txt");
    expect(s.windows).toHaveLength(1);
    expect(s.windows[0].appId).toBe("about");
    expect(s.windows[0].mode).toBe("normal");
    expect(s.windows[0].z).toBe(s.nextZ - 1);
  });

  it("does not open a second window for an already-open singleton app, focuses instead", () => {
    let s = open(initialWindowState, "about");
    const firstId = s.windows[0].id;
    s = open(s, "about");
    expect(s.windows).toHaveLength(1);
    expect(s.windows[0].id).toBe(firstId);
    expect(s.windows[0].mode).toBe("normal");
  });

  it("allows multiple distinct project windows", () => {
    let s = open(initialWindowState, "project:a", "A");
    s = open(s, "project:b", "B");
    expect(s.windows).toHaveLength(2);
  });

  it("closes a window by id", () => {
    let s = open(initialWindowState, "about");
    const id = s.windows[0].id;
    s = windowReducer(s, { type: "close", id });
    expect(s.windows).toHaveLength(0);
  });

  it("focus bumps z above all others", () => {
    let s = open(initialWindowState, "about");
    s = open(s, "contact");
    const aboutId = s.windows[0].id;
    s = windowReducer(s, { type: "focus", id: aboutId });
    const about = s.windows.find((w) => w.id === aboutId)!;
    const other = s.windows.find((w) => w.id !== aboutId)!;
    expect(about.z).toBeGreaterThan(other.z);
  });

  it("move updates x/y", () => {
    let s = open(initialWindowState, "about");
    const id = s.windows[0].id;
    s = windowReducer(s, { type: "move", id, x: 123, y: 45 });
    expect(s.windows[0].x).toBe(123);
    expect(s.windows[0].y).toBe(45);
  });

  it("minimize then restore toggles mode and focuses on restore", () => {
    let s = open(initialWindowState, "about");
    const id = s.windows[0].id;
    s = windowReducer(s, { type: "minimize", id });
    expect(s.windows[0].mode).toBe("minimized");
    s = windowReducer(s, { type: "restore", id });
    expect(s.windows[0].mode).toBe("normal");
    expect(s.windows[0].z).toBe(s.nextZ - 1);
  });

  it("toggleMaximize switches between normal and maximized", () => {
    let s = open(initialWindowState, "about");
    const id = s.windows[0].id;
    s = windowReducer(s, { type: "toggleMaximize", id });
    expect(s.windows[0].mode).toBe("maximized");
    s = windowReducer(s, { type: "toggleMaximize", id });
    expect(s.windows[0].mode).toBe("normal");
  });
});
