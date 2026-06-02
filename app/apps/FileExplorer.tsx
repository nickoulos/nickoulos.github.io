"use client";

import { useWindows } from "../os/WindowManager";
import { useSoundSafe } from "../systems/useSound";
import { useSecrets } from "../systems/useSecrets";
import { PROJECTS, MYSTERY } from "../content/projects";

export function FileExplorer() {
  const { open } = useWindows();
  const { play } = useSoundSafe();
  const { trigger } = useSecrets();

  const files = [...PROJECTS, MYSTERY];

  return (
    <div className="grid grid-cols-3 gap-3">
      {files.map((f) => (
        <button
          key={f.slug}
          className="flex flex-col items-center gap-1 bg-transparent p-1 text-black"
          onDoubleClick={() => {
            play("open");
            if (f.slug === "mystery") trigger("mystery-file");
            open(`project:${f.slug}`, f.title);
          }}
        >
          <span className="text-2xl">{f.slug === "mystery" ? "❓" : "📁"}</span>
          <span className="text-[10px] text-center break-all">{f.name}</span>
        </button>
      ))}
    </div>
  );
}
