# Mobile-Adaptive KOULOS·OS Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the Windows-95-desktop-in-a-CRT portfolio fill the viewport and be fully usable on phones (≤640px), while leaving the desktop (>640px) experience byte-for-byte unchanged.

**Architecture:** A pure predicate `isMobileWidth(width)` + a client hook `useIsMobile()` (mirrors the existing `idle.ts` / `useIdle.tsx` split) drive conditional layout. Shared `TASKBAR_HEIGHT` constants keep the taskbar and full-screen window height in sync. On mobile: the CRT shell fills a dynamic-viewport root, windows render full-screen with touch-sized buttons, drag is disabled, icons/file-items open on single tap, and the taskbar becomes an app switcher.

**Tech Stack:** Next.js 15 (App Router, client components), React 19, Tailwind CSS v4, Vitest (node environment).

## Global Constraints

- **Breakpoint:** mobile/touch mode applies at viewport width **≤ 640px** (`MOBILE_MAX_WIDTH = 640`). This equals Tailwind v4's default `sm` (40rem) — use `sm:` utilities for pure-CSS responsive styling and `useIsMobile()` for behavioral branching.
- **Desktop unchanged:** any code path where `isMobile === false` must render exactly as it does today. Every change is additive/conditional.
- **No new dependencies.** Vitest runs in the `node` environment (`vitest.config.ts`), so tests must be pure functions — do not introduce jsdom / testing-library.
- **Tests:** `include: ["app/**/*.test.ts"]` — test files are `.test.ts` (not `.tsx`).
- **Typecheck without network:** verify with `npx tsc --noEmit` (avoid `npm run build`, whose `prebuild` step hits GitHub).

---

## File Structure

**Create:**
- `app/systems/mobile.ts` — pure: `MOBILE_MAX_WIDTH`, `isMobileWidth(width)`.
- `app/systems/mobile.test.ts` — unit tests for `isMobileWidth`.
- `app/systems/useIsMobile.tsx` — `"use client"` hook returning `boolean`.
- `app/os/constants.ts` — `TASKBAR_HEIGHT`, `TASKBAR_HEIGHT_MOBILE`.

**Modify:**
- `app/globals.css` — add `.app-root` dynamic-viewport height utility.
- `app/os/CrtFrame.tsx` — viewport-fill root + thin bezel on mobile.
- `app/os/Window.tsx` — full-screen + touch buttons + drag-off on mobile.
- `app/os/Taskbar.tsx` — touch height + app-switcher buttons on mobile.
- `app/os/StartMenu.tsx` — track taskbar height; touch-sized items.
- `app/os/DesktopIcon.tsx` — single-tap-to-open on mobile.
- `app/os/Desktop.tsx` — icon grid on mobile.
- `app/apps/FileExplorer.tsx` — single-tap-to-open on mobile.
- `app/apps/ProjectWindow.tsx` / `app/apps/MailWindow.tsx` — relax fixed `min-width` below `sm`.

---

## Task 1: Mobile detection + layout constants (foundation)

**Files:**
- Create: `app/systems/mobile.ts`
- Create: `app/systems/mobile.test.ts`
- Create: `app/systems/useIsMobile.tsx`
- Create: `app/os/constants.ts`

**Interfaces:**
- Produces: `MOBILE_MAX_WIDTH: number` (640), `isMobileWidth(width: number): boolean` from `app/systems/mobile`; `useIsMobile(): boolean` from `app/systems/useIsMobile`; `TASKBAR_HEIGHT: number` (30), `TASKBAR_HEIGHT_MOBILE: number` (44) from `app/os/constants`.

- [ ] **Step 1: Write the failing test**

Create `app/systems/mobile.test.ts`:

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — cannot resolve `./mobile` (module does not exist yet).

- [ ] **Step 3: Create the pure module**

Create `app/systems/mobile.ts`:

```ts
/** Viewport width (px) at or below which the OS switches to touch-friendly mode.
 *  Equals Tailwind's default `sm` breakpoint (40rem), so CSS `sm:` utilities and
 *  this JS predicate agree. */
export const MOBILE_MAX_WIDTH = 640;

/** Pure predicate: is the given viewport width in mobile/touch range? */
export function isMobileWidth(width: number): boolean {
  return width <= MOBILE_MAX_WIDTH;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS — `isMobileWidth` suite green; existing suites still pass.

- [ ] **Step 5: Create the hook**

Create `app/systems/useIsMobile.tsx`:

```tsx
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
```

- [ ] **Step 6: Create the layout constants**

Create `app/os/constants.ts`:

```ts
/** Taskbar height in px. Full-screen/maximized windows subtract this from their
 *  height, so the taskbar and windows MUST read the same value — never inline it. */
export const TASKBAR_HEIGHT = 30;         // desktop (classic Win95)
export const TASKBAR_HEIGHT_MOBILE = 44;  // touch-friendly
```

- [ ] **Step 7: Typecheck and commit**

Run: `npx tsc --noEmit`
Expected: no errors.

```bash
git add app/systems/mobile.ts app/systems/mobile.test.ts app/systems/useIsMobile.tsx app/os/constants.ts
git commit -m "Add mobile breakpoint predicate, hook, and taskbar constants"
```

---

## Task 2: CrtFrame — viewport fill + thin bezel on mobile

**Files:**
- Modify: `app/globals.css` (add `.app-root`)
- Modify: `app/os/CrtFrame.tsx`

**Interfaces:**
- Consumes: `useIsMobile()` from `app/systems/useIsMobile`.

- [ ] **Step 1: Add the dynamic-viewport root utility**

In `app/globals.css`, append after the `.crt-flicker` block (end of file):

```css
/* Full dynamic-viewport root so the taskbar is never hidden behind the mobile
   browser's address bar. dvh tracks the visible area; vh is the old fallback. */
.app-root {
  width: 100vw;
  height: 100vh;   /* fallback for browsers without dvh */
  height: 100dvh;  /* dynamic viewport height */
}
```

- [ ] **Step 2: Rewrite CrtFrame with mobile branch**

Replace the entire contents of `app/os/CrtFrame.tsx` with:

```tsx
"use client";

import type { ReactNode } from "react";
import { useSecrets } from "../systems/useSecrets";
import { useIsMobile } from "../systems/useIsMobile";

export function CrtFrame({ children }: { children: ReactNode }) {
  const { trigger } = useSecrets();
  const isMobile = useIsMobile();

  return (
    <div
      className={`app-root flex items-center justify-center bg-[#2a2620] ${
        isMobile ? "p-1.5" : "p-4"
      }`}
    >
      {/* Monitor shell */}
      <div
        className={`relative ${
          isMobile ? "rounded-[10px] p-1.5 pb-7" : "rounded-[18px] p-5 pb-10"
        }`}
        style={{
          background: "linear-gradient(#d8cfb0,#bdb393)",
          boxShadow:
            "0 18px 40px rgba(0,0,0,.6), inset 0 2px 4px rgba(255,255,255,.5)",
          width: isMobile ? "100%" : "min(96vw, 1100px)",
          height: isMobile ? "100%" : "min(92vh, 760px)",
        }}
      >
        {/* Glass screen */}
        <div
          className="relative w-full h-full overflow-hidden"
          style={{
            borderRadius: isMobile ? "12px / 10px" : "26px / 20px",
            boxShadow: "inset 0 0 40px rgba(0,0,0,.7)",
          }}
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
        <div
          className={`absolute left-0 right-0 flex items-center justify-center font-bold tracking-widest text-[#6b6248] ${
            isMobile ? "bottom-1 gap-2 text-[9px]" : "bottom-2 gap-3 text-[11px]"
          }`}
        >
          <button
            className="bg-transparent text-[#6b6248]"
            onClick={() => trigger("monitor-brand")}
          >
            ◖ KOULOS·OS ◗
          </button>
          <span
            className="inline-block w-1.5 h-1.5 rounded-full bg-[#33ff00]"
            style={{ boxShadow: "0 0 6px #33ff00" }}
          />
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Live check**

Run `npm run dev`, open in a browser at a **375px** viewport (DevTools device toolbar → iPhone SE/12).
Expected: the OS fills the screen with only a slim beige frame; the teal desktop reaches near the edges; **no dark letterbox around the monitor**; no horizontal scrollbar; the `KOULOS·OS` brand strip is compact at the bottom. At **>640px** the frame looks exactly as before.

- [ ] **Step 5: Commit**

```bash
git add app/globals.css app/os/CrtFrame.tsx
git commit -m "CrtFrame: fill dynamic viewport with a thin bezel on mobile"
```

---

## Task 3: Window — full-screen + touch targets on mobile

**Files:**
- Modify: `app/os/Window.tsx`

**Interfaces:**
- Consumes: `useIsMobile()`; `TASKBAR_HEIGHT`, `TASKBAR_HEIGHT_MOBILE` from `app/os/constants`.

- [ ] **Step 1: Rewrite Window with mobile branch**

Replace the entire contents of `app/os/Window.tsx` with:

```tsx
"use client";

import { useRef, type ReactNode, type PointerEvent } from "react";
import { useWindows } from "./WindowManager";
import { useSoundSafe } from "../systems/useSound";
import { useIsMobile } from "../systems/useIsMobile";
import { TASKBAR_HEIGHT, TASKBAR_HEIGHT_MOBILE } from "./constants";
import type { WindowRecord } from "./types";

export function Window({ win, children }: { win: WindowRecord; children: ReactNode }) {
  const { focus, close, minimize, toggleMaximize, move } = useWindows();
  const { play } = useSoundSafe();
  const isMobile = useIsMobile();
  const drag = useRef<{ dx: number; dy: number } | null>(null);

  if (win.mode === "minimized") return null;

  // On mobile every window is full-screen; on desktop honour the maximized flag.
  const fullScreen = isMobile || win.mode === "maximized";
  const draggable = !fullScreen;
  const taskbarH = isMobile ? TASKBAR_HEIGHT_MOBILE : TASKBAR_HEIGHT;

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggable) return;
    focus(win.id);
    drag.current = { dx: e.clientX - win.x, dy: e.clientY - win.y };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    move(win.id, e.clientX - drag.current.dx, e.clientY - drag.current.dy);
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  const style: React.CSSProperties = fullScreen
    ? { left: 0, top: 0, width: "100%", height: `calc(100% - ${taskbarH}px)`, zIndex: win.z }
    : { left: win.x, top: win.y, width: 420, zIndex: win.z };

  return (
    <div
      className="bevel-out absolute bg-[var(--color-win-gray)] flex flex-col"
      style={style}
      onMouseDown={() => focus(win.id)}
    >
      {/* Title bar */}
      <div
        className="flex items-center justify-between px-1 py-0.5 text-white font-bold select-none"
        style={{
          background: "linear-gradient(90deg,#000080,#1084d0)",
          cursor: draggable ? "move" : "default",
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onDoubleClick={() => { if (!isMobile) toggleMaximize(win.id); }}
      >
        <span className="truncate pl-1">{win.title}</span>
        <span className={isMobile ? "flex gap-1" : "flex gap-0.5"}>
          <TitleButton label="_" big={isMobile} onClick={() => { play("click"); minimize(win.id); }} />
          {!isMobile && (
            <TitleButton label="▢" onClick={() => { play("click"); toggleMaximize(win.id); }} />
          )}
          <TitleButton label="✕" big={isMobile} onClick={() => { play("click"); close(win.id); }} />
        </span>
      </div>
      {/* Body */}
      <div className="bevel-in m-0.5 bg-[var(--color-win-gray)] flex-1 overflow-auto p-2 text-black">
        {children}
      </div>
    </div>
  );
}

function TitleButton({
  label, onClick, big = false,
}: { label: string; onClick: () => void; big?: boolean }) {
  return (
    <button
      className={`bevel-out bg-[var(--color-win-gray)] text-black leading-none flex items-center justify-center ${
        big ? "w-10 h-10 text-[15px]" : "w-4 h-4 text-[10px]"
      }`}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
    >
      {label}
    </button>
  );
}
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Live check**

With `npm run dev` at 375px: open an app. Expected — the window covers the whole screen above the taskbar; **no part is off-screen**; the title bar shows only `_` (minimize) and `✕` (close), each ~40px and easily tappable; there is **no** maximize button; the window cannot be dragged. At >640px, windows open at the cascade position with the classic 3 small buttons and drag works.

- [ ] **Step 4: Commit**

```bash
git add app/os/Window.tsx
git commit -m "Window: full-screen with touch-sized controls on mobile"
```

---

## Task 4: Taskbar + StartMenu — touch height and app switching

**Files:**
- Modify: `app/os/Taskbar.tsx`
- Modify: `app/os/StartMenu.tsx`

**Interfaces:**
- Consumes: `useIsMobile()`; `TASKBAR_HEIGHT`, `TASKBAR_HEIGHT_MOBILE` from `app/os/constants`.

- [ ] **Step 1: Rewrite Taskbar with mobile branch**

Replace the entire contents of `app/os/Taskbar.tsx` with:

```tsx
"use client";

import { useState } from "react";
import { useWindows } from "./WindowManager";
import { useSoundSafe } from "../systems/useSound";
import { useIsMobile } from "../systems/useIsMobile";
import { TASKBAR_HEIGHT, TASKBAR_HEIGHT_MOBILE } from "./constants";
import { StartMenu } from "./StartMenu";
import { Tray } from "./Tray";

export function Taskbar() {
  const { state, restore, minimize, focus } = useWindows();
  const { play } = useSoundSafe();
  const isMobile = useIsMobile();
  const [startOpen, setStartOpen] = useState(false);

  const height = isMobile ? TASKBAR_HEIGHT_MOBILE : TASKBAR_HEIGHT;

  return (
    <div
      className="absolute bottom-0 left-0 right-0 bevel-out bg-[var(--color-win-gray)] flex items-center gap-1 px-1 z-[9998]"
      style={{ height }}
    >
      <button
        className={`bevel-out bg-[var(--color-win-gray)] font-bold text-black ${
          isMobile ? "px-3 py-2" : "px-2 py-0.5"
        }`}
        onClick={() => { play("click"); setStartOpen((o) => !o); }}
      >
        ⊞ Start
      </button>
      {startOpen && <StartMenu onClose={() => setStartOpen(false)} />}

      <div className="flex gap-1 flex-1 overflow-hidden">
        {state.windows.map((w) => (
          <button
            key={w.id}
            className={`text-black truncate bg-[var(--color-win-gray)] ${
              w.mode === "minimized" ? "bevel-out" : "bevel-in"
            } ${
              isMobile
                ? "px-2 py-2 text-[12px] flex-1 min-w-0"
                : "px-2 py-0.5 text-[11px] max-w-[140px]"
            }`}
            onClick={() => {
              play("click");
              if (w.mode === "minimized") restore(w.id);
              else minimize(w.id);
              focus(w.id);
            }}
          >
            {w.title}
          </button>
        ))}
      </div>

      <Tray />
    </div>
  );
}
```

- [ ] **Step 2: Rewrite StartMenu with mobile branch**

Replace the entire contents of `app/os/StartMenu.tsx` with:

```tsx
"use client";

import { useWindows } from "./WindowManager";
import { useSoundSafe } from "../systems/useSound";
import { useSecrets } from "../systems/useSecrets";
import { useIsMobile } from "../systems/useIsMobile";
import { TASKBAR_HEIGHT, TASKBAR_HEIGHT_MOBILE } from "./constants";
import { DESKTOP_APPS } from "./registry";

export function StartMenu({ onClose }: { onClose: () => void }) {
  const { open } = useWindows();
  const { play } = useSoundSafe();
  const { trigger } = useSecrets();
  const isMobile = useIsMobile();

  const itemClass = `w-full text-left text-black hover:bg-[#000080] hover:text-white ${
    isMobile ? "px-3 py-2" : "px-2 py-1"
  }`;

  return (
    <div
      className={`bevel-out absolute left-0 bg-[var(--color-win-gray)] z-[9999] flex ${
        isMobile ? "w-[70vw] max-w-[280px]" : "w-52"
      }`}
      style={{ bottom: isMobile ? TASKBAR_HEIGHT_MOBILE : TASKBAR_HEIGHT }}
      onMouseLeave={onClose}
    >
      <div
        className="w-6 shrink-0"
        style={{ background: "linear-gradient(#000080,#1084d0)" }}
      />
      <ul className="list-none m-0 p-1 flex-1 flex flex-col gap-0.5">
        {DESKTOP_APPS.map((a) => (
          <li key={a.appId}>
            <button
              className={itemClass}
              onClick={() => { play("open"); open(a.appId, a.label); onClose(); }}
            >
              {a.icon} {a.label}
            </button>
          </li>
        ))}
        <li className="border-t border-[var(--color-win-gray-dark)] mt-1 pt-1">
          <button
            className={itemClass}
            onClick={() => { trigger("start-credits"); onClose(); }}
          >
            ⓘ Credits
          </button>
        </li>
      </ul>
    </div>
  );
}
```

- [ ] **Step 3: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Live check**

At 375px with a window or two open: the taskbar is taller (~44px); open-window buttons stretch to share the width and are easy to tap; tapping one minimizes/restores it. Tap **Start** — the menu opens sitting directly on top of the taskbar (no gap, no overlap) with comfortably tappable items. At >640px the taskbar is 30px and identical to before.

- [ ] **Step 5: Commit**

```bash
git add app/os/Taskbar.tsx app/os/StartMenu.tsx
git commit -m "Taskbar/StartMenu: touch-sized app switcher tracking taskbar height"
```

---

## Task 5: Desktop icons — grid + single-tap on mobile

**Files:**
- Modify: `app/os/DesktopIcon.tsx`
- Modify: `app/os/Desktop.tsx`

**Interfaces:**
- Consumes: `useIsMobile()`.

- [ ] **Step 1: Rewrite DesktopIcon with single-tap on mobile**

Replace the entire contents of `app/os/DesktopIcon.tsx` with:

```tsx
"use client";

import { useState } from "react";
import { useIsMobile } from "../systems/useIsMobile";

export function DesktopIcon({
  icon, label, onOpen,
}: { icon: string; label: string; onOpen: () => void }) {
  const [sel, setSel] = useState(false);
  const isMobile = useIsMobile();

  return (
    <button
      className={`flex flex-col items-center gap-1 bg-transparent ${
        isMobile ? "w-full p-2" : "w-16 p-1"
      }`}
      onClick={() => { if (isMobile) onOpen(); else setSel(true); }}
      onBlur={() => setSel(false)}
      onDoubleClick={() => { if (!isMobile) onOpen(); }}
    >
      <span className={`drop-shadow-[1px_1px_0_rgba(0,0,0,0.6)] ${isMobile ? "text-4xl" : "text-3xl"}`}>
        {icon}
      </span>
      <span
        className="text-[10px] text-white text-center px-0.5"
        style={sel ? { background: "#000080", outline: "1px dotted #fff" } : undefined}
      >
        {label}
      </span>
    </button>
  );
}
```

- [ ] **Step 2: Switch the icon container to a grid on mobile**

In `app/os/Desktop.tsx`:

Add the hook import after the existing imports (below the `useSoundSafe` import line):

```tsx
import { useIsMobile } from "../systems/useIsMobile";
```

Inside `Desktop()`, add the hook alongside the other hook calls (after `const { play } = useSoundSafe();`):

```tsx
  const isMobile = useIsMobile();
```

Replace the desktop-icons container opening tag:

```tsx
      <div className="absolute top-3 left-3 flex flex-col gap-3">
```

with:

```tsx
      <div
        className={
          isMobile
            ? "absolute top-3 left-3 right-3 grid grid-cols-3 gap-4"
            : "absolute top-3 left-3 flex flex-col gap-3"
        }
      >
```

(Leave the `DESKTOP_APPS.map(...)` body and everything else in `Desktop.tsx` unchanged.)

- [ ] **Step 3: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Live check**

At 375px: desktop icons lay out in a 3-column grid across the top with larger glyphs and roomy tap areas; a **single tap** on an icon opens its window full-screen. At >640px: icons remain a single left-hand column and still require a double-click to open (single click just selects).

- [ ] **Step 5: Commit**

```bash
git add app/os/DesktopIcon.tsx app/os/Desktop.tsx
git commit -m "Desktop icons: grid layout and single-tap open on mobile"
```

---

## Task 6: Content windows — single-tap + fluid width

**Files:**
- Modify: `app/apps/FileExplorer.tsx`
- Modify: `app/apps/ProjectWindow.tsx`
- Modify: `app/apps/MailWindow.tsx`

**Interfaces:**
- Consumes: `useIsMobile()` (FileExplorer only). ProjectWindow/MailWindow use CSS-only `sm:` utilities (they stay server components).

- [ ] **Step 1: FileExplorer — open on single tap on mobile**

Replace the entire contents of `app/apps/FileExplorer.tsx` with:

```tsx
"use client";

import { useWindows } from "../os/WindowManager";
import { useSoundSafe } from "../systems/useSound";
import { useSecrets } from "../systems/useSecrets";
import { useIsMobile } from "../systems/useIsMobile";
import { PROJECTS, MYSTERY } from "../content/projects";

export function FileExplorer() {
  const { open } = useWindows();
  const { play } = useSoundSafe();
  const { trigger } = useSecrets();
  const isMobile = useIsMobile();

  const files = [...PROJECTS, MYSTERY];

  const openFile = (slug: string, title: string) => {
    play("open");
    if (slug === "mystery") trigger("mystery-file");
    open(`project:${slug}`, title);
  };

  return (
    <div className="grid grid-cols-3 gap-3">
      {files.map((f) => (
        <button
          key={f.slug}
          className="flex flex-col items-center gap-1 bg-transparent p-1 text-black"
          onClick={() => { if (isMobile) openFile(f.slug, f.title); }}
          onDoubleClick={() => { if (!isMobile) openFile(f.slug, f.title); }}
        >
          <span className="text-2xl">{f.slug === "mystery" ? "❓" : "📁"}</span>
          <span className="text-[10px] text-center break-all">{f.name}</span>
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: ProjectWindow — relax fixed min-width below `sm`**

In `app/apps/ProjectWindow.tsx`, change the outer container className:

```tsx
    <div className="flex flex-col gap-3 min-w-[300px]">
```

to:

```tsx
    <div className="flex flex-col gap-3 min-w-0 sm:min-w-[300px]">
```

- [ ] **Step 3: MailWindow — relax fixed min-width below `sm`**

In `app/apps/MailWindow.tsx`, change the outer container className:

```tsx
    <div className="flex flex-col gap-2 min-w-[260px]">
```

to:

```tsx
    <div className="flex flex-col gap-2 min-w-0 sm:min-w-[260px]">
```

- [ ] **Step 4: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 5: Live check**

At **320px** (narrowest common phone): open **My Work** (FileExplorer) and single-tap a file — its project window opens; the project and contact windows show **no horizontal scrollbar** inside the body. At >640px, project/contact windows keep their comfortable minimum width and still open on double-click.

- [ ] **Step 6: Commit**

```bash
git add app/apps/FileExplorer.tsx app/apps/ProjectWindow.tsx app/apps/MailWindow.tsx
git commit -m "Content windows: single-tap open and fluid width on mobile"
```

---

## Final Verification

- [ ] `npm test` — all suites pass (including the new `isMobileWidth` tests).
- [ ] `npx tsc --noEmit` — no type errors.
- [ ] Live at 375px and 320px: OS fills the viewport, no dark letterbox, no horizontal scroll, taskbar visible at the true bottom with the browser address bar showing, every desktop icon + file opens a fully-visible window on a single tap, title-bar close/minimize are comfortably tappable.
- [ ] Live at 641px+ (e.g. 1024px): visually and behaviourally identical to `main` before this change (draggable cascading 420px windows, 3-button title bars, 30px taskbar, single-column icons, double-click to open).

## Notes / Known Trade-offs

- **Hydration flash:** `useIsMobile()` returns `false` on first paint, so a phone briefly shows the desktop layout for one frame before the effect flips it. There are no open windows at load, so the only visible correction is the icon column → grid and bezel padding — acceptable, and avoids SSR hydration mismatches.
- The default Next.js viewport meta (`width=device-width, initial-scale=1`) is already injected; no change needed.
