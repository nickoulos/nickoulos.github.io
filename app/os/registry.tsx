import type { WindowRecord } from "./types";
import { FileExplorer } from "../apps/FileExplorer";
import { Notepad } from "../apps/Notepad";
import { MailWindow } from "../apps/MailWindow";
import { MediaPlayer } from "../apps/MediaPlayer";
import { ProjectWindow } from "../apps/ProjectWindow";
import { PROJECTS, MYSTERY } from "../content/projects";

export interface DesktopApp {
  appId: "my-work" | "about" | "contact" | "player";
  label: string;
  icon: string;
}

// Desktop icons (the launchers shown on the desktop + start menu).
export const DESKTOP_APPS: DesktopApp[] = [
  { appId: "my-work", label: "My Work", icon: "🗂️" },
  { appId: "about", label: "About.txt", icon: "📝" },
  { appId: "contact", label: "Contact", icon: "📧" },
  { appId: "player", label: "Player", icon: "🎵" },
];

export function renderAppBody(win: WindowRecord) {
  if (win.appId.startsWith("project:")) {
    const slug = win.appId.slice("project:".length);
    const project = [...PROJECTS, MYSTERY].find((p) => p.slug === slug);
    return project ? <ProjectWindow project={project} /> : <p>Not found.</p>;
  }
  switch (win.appId) {
    case "my-work":
      return <FileExplorer />;
    case "about":
      return <Notepad />;
    case "contact":
      return <MailWindow />;
    case "player":
      return <MediaPlayer />;
    default:
      return null;
  }
}
