import type { AppId, WindowRecord, WindowState } from "./types";

export const initialWindowState: WindowState = {
  windows: [],
  nextZ: 1,
  seq: 1,
};

// Apps that may only have one window open at a time.
const SINGLETON: AppId[] = ["my-work", "about", "contact", "player"];

export type WindowAction =
  | { type: "open"; appId: AppId; title?: string }
  | { type: "close"; id: string }
  | { type: "focus"; id: string }
  | { type: "move"; id: string; x: number; y: number }
  | { type: "minimize"; id: string }
  | { type: "restore"; id: string }
  | { type: "toggleMaximize"; id: string };

const CASCADE = 26;

function bump(state: WindowState, id: string): WindowState {
  return {
    ...state,
    nextZ: state.nextZ + 1,
    windows: state.windows.map((w) =>
      w.id === id ? { ...w, z: state.nextZ } : w
    ),
  };
}

export function windowReducer(
  state: WindowState,
  action: WindowAction
): WindowState {
  switch (action.type) {
    case "open": {
      if (SINGLETON.includes(action.appId)) {
        const existing = state.windows.find((w) => w.appId === action.appId);
        if (existing) {
          const restored = {
            ...state,
            windows: state.windows.map((w) =>
              w.id === existing.id ? { ...w, mode: "normal" as const } : w
            ),
          };
          return bump(restored, existing.id);
        }
      }
      const id = `win-${state.seq}`;
      const offset = (state.windows.length % 6) * CASCADE;
      const win: WindowRecord = {
        id,
        appId: action.appId,
        title: action.title ?? action.appId,
        x: 120 + offset,
        y: 40 + offset,
        z: state.nextZ,
        mode: "normal",
      };
      return {
        windows: [...state.windows, win],
        nextZ: state.nextZ + 1,
        seq: state.seq + 1,
      };
    }
    case "close":
      return {
        ...state,
        windows: state.windows.filter((w) => w.id !== action.id),
      };
    case "focus":
      return bump(state, action.id);
    case "move":
      return {
        ...state,
        windows: state.windows.map((w) =>
          w.id === action.id ? { ...w, x: action.x, y: action.y } : w
        ),
      };
    case "minimize":
      return {
        ...state,
        windows: state.windows.map((w) =>
          w.id === action.id ? { ...w, mode: "minimized" } : w
        ),
      };
    case "restore": {
      const restored = {
        ...state,
        windows: state.windows.map((w) =>
          w.id === action.id ? { ...w, mode: "normal" as const } : w
        ),
      };
      return bump(restored, action.id);
    }
    case "toggleMaximize":
      return {
        ...state,
        windows: state.windows.map((w) =>
          w.id === action.id
            ? { ...w, mode: w.mode === "maximized" ? "normal" : "maximized" }
            : w
        ),
      };
    default:
      return state;
  }
}
