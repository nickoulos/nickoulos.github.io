export type AppId =
  | "my-work"
  | "about"
  | "contact"
  | "player"
  | `project:${string}`;

export type WindowMode = "normal" | "minimized" | "maximized";

export interface WindowRecord {
  id: string;          // unique instance id
  appId: AppId;        // which app this window hosts
  title: string;       // titlebar text
  x: number;           // left, px
  y: number;           // top, px
  z: number;           // stacking order; higher = front
  mode: WindowMode;
}

export interface WindowState {
  windows: WindowRecord[];
  nextZ: number;       // monotonic counter for focus ordering
  seq: number;         // monotonic counter for unique ids
}
