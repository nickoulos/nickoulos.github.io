# Mobile-Adaptive KOULOS·OS — Design

**Date:** 2026-07-24
**Status:** Approved

## Problem

The portfolio is a Windows-95 desktop rendered inside a CRT monitor. It was built
for landscape desktop (mouse, ~1024px+ width) and has **zero mobile handling** —
no media queries, hardcoded pixel geometry. On a phone this produces concrete bugs:

1. **Does not fill the screen / parts not visible.** The root uses `h-screen`
   (`100vh`), which on mobile browsers includes the area behind the address bar.
   The taskbar (bottom 30px) is pushed out of the visible viewport.
2. **Windows open off-screen.** `Window` is hardcoded to `width: 420px` and opens
   at `x: 120, y: 40`. On a 375px-wide phone the window starts 120px from the left,
   is 420px wide, and overflows to the right — most of it is unreachable.
3. **Touch targets too small.** Title-bar buttons are `16×16px`, far below the
   ~44px touch minimum.
4. **CRT letterbox waste.** `CrtFrame` centers a fixed monitor shell
   (`min(96vw,1100px) × min(92vh,760px)`) with heavy padding (`p-5 pb-10`),
   wasting scarce phone real estate on the beige bezel.

## Goals

- On phones, the OS **fills the viewport** and **everything is reachable**.
- Preserve the Win95/CRT identity (this is the whole point of the site).
- Touch-native interaction: no reliance on precise dragging or tiny buttons.
- **Desktop behavior above the breakpoint is unchanged.**

## Decisions (locked)

| Decision | Choice |
|---|---|
| Mobile strategy | **Adaptive desktop** — same components, touch mode below breakpoint |
| CRT bezel on mobile | **Thin bezel** — keep identity, reclaim space |
| Breakpoint | **≤640px** gets touch mode; >640px keeps the classic draggable desktop |
| Drag on mobile | **Disabled** (windows are full-screen, so nothing to drag) |

## Architecture

One responsive codebase — no separate mobile app tree.

A single hook drives all conditional behavior:

```
useIsMobile(): boolean
  - wraps window.matchMedia("(max-width: 640px)")
  - SSR-safe: returns false during server render / first paint, then
    subscribes to the media query and updates on change
  - lives in app/systems/ alongside the other hooks
```

Components read `useIsMobile()` and branch their layout/props. No global state
change, no new context — the hook is cheap and each consumer subscribes.

## Component-by-component changes

### 1. Viewport fill (globals.css + CrtFrame)
- Introduce a dynamic-viewport height utility: `100dvh` with `100svh` / `100vh`
  fallback for older browsers. Apply to the CRT root so the taskbar always sits at
  the true visible bottom.
- `html, body` already `overflow: hidden` — keep. The custom pixel cursor is a
  no-op on touch and can stay.

### 2. CrtFrame (thin bezel)
- Desktop: unchanged.
- Mobile (`useIsMobile`): outer wrapper padding drops to a slim frame; the monitor
  shell fills `100vw × 100dvh` (rounded corners minimal/removed); keep the
  `KOULOS·OS` brand + power-LED strip but compact so it doesn't steal height.
- The `p-4` on the outer wrapper and `p-5 pb-10` on the shell become small mobile
  values.

### 3. Window (biggest fix)
- Mobile: render full-screen regardless of stored `x/y/width` — behave like the
  existing `maximized` mode (`left:0, top:0, width:100%, height:calc(100% - taskbar)`).
- Disable pointer-drag on mobile (drag handlers no-op / not attached).
- Title-bar buttons: grow to `≥40px` hit area on mobile (visually can stay Win95,
  but padding/min-size ensures tappability). Hide the **maximize** button on mobile
  (redundant — always full-screen); keep minimize + close.
- Desktop path stays exactly as-is.

### 4. Taskbar (app switcher)
- Mobile: taller touch height; window buttons flex to share width; tap brings a
  window to front / restores it. Start button + tray remain.
- Desktop: unchanged.
- **Coupling:** the full-screen window height (`calc(100% - <taskbar>)`) must use
  the same taskbar height as the mobile taskbar. Desktop uses 30px today; if the
  mobile taskbar grows, both must reference the same value (share a constant / CSS
  var) so the window neither overlaps nor leaves a gap.

### 5. Desktop icons
- Mobile: reflow the tight top-left `flex-col` column into a comfortable grid with
  larger tap targets and spacing.
- Desktop: unchanged.

### 6. Content app windows
- Notepad, ProjectWindow, MailWindow, MediaPlayer, FileExplorer inherit the
  full-screen window sizing automatically. Spot-check each for **fixed pixel widths**
  that would overflow a 375px screen and make them fluid where needed.

## Testing

- **Unit:** `useIsMobile` — returns false on server, tracks matchMedia changes.
  (Add to existing vitest suite.)
- **Manual / live:** verify at 375px (iPhone), 414px, and the 640px boundary:
  - OS fills viewport, no beige letterbox, no horizontal scroll.
  - Taskbar visible at true bottom with the browser address bar showing.
  - Every desktop icon opens a window that is fully on-screen.
  - Title-bar close/minimize are comfortably tappable.
  - >640px is visually identical to today (regression check).

## Out of scope (YAGNI)

- Landscape-specific layout (handled by width breakpoint only).
- Touch resize handles / window snapping.
- Swipe gestures for window switching (tap the taskbar is enough).
- Any redesign of desktop (>640px) behavior.
