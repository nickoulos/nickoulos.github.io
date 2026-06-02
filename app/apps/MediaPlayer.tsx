"use client";

import { useState } from "react";
import { useSoundSafe } from "../systems/useSound";

const TRACKS = ["01 — dial_up.mid", "02 — teal_dreams.mid", "03 — static.mid"];

export function MediaPlayer() {
  const { play, muted, toggleMuted } = useSoundSafe();
  const [track, setTrack] = useState(0);
  const [playing, setPlaying] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <div className="bevel-in bg-black text-[#33ff66] px-2 py-1 font-mono text-[11px]">
        {playing ? "▶" : "⏸"} {TRACKS[track]}
      </div>
      <div className="flex gap-1">
        <Btn label="⏮" onClick={() => { play("click"); setTrack((t) => (t + TRACKS.length - 1) % TRACKS.length); }} />
        <Btn label={playing ? "⏸" : "▶"} onClick={() => { play("click"); setPlaying((p) => !p); }} />
        <Btn label="⏭" onClick={() => { play("click"); setTrack((t) => (t + 1) % TRACKS.length); }} />
        <Btn label={muted ? "🔇" : "🔊"} onClick={toggleMuted} />
      </div>
      <p className="m-0 text-[10px] text-[var(--color-win-gray-dark)]">
        (Toy player — sounds are synthesized blips, not real tracks.)
      </p>
    </div>
  );
}

function Btn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button className="bevel-out bg-[var(--color-win-gray)] px-2 py-1 text-black" onClick={onClick}>
      {label}
    </button>
  );
}
