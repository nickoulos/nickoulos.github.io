export type Sfx = "click" | "open" | "error" | "startup" | "hover";

// Frequency + duration recipe per sound (simple retro blips).
const RECIPES: Record<Sfx, { freq: number; ms: number; type: OscillatorType }> = {
  click: { freq: 220, ms: 40, type: "square" },
  open: { freq: 660, ms: 90, type: "square" },
  error: { freq: 140, ms: 220, type: "sawtooth" },
  startup: { freq: 520, ms: 300, type: "triangle" },
  hover: { freq: 880, ms: 25, type: "square" },
};

let ctx: AudioContext | null = null;

function audioCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

export function playSfx(name: Sfx, muted: boolean): void {
  if (muted) return;
  const ac = audioCtx();
  if (!ac) return;
  const r = RECIPES[name];
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = r.type;
  osc.frequency.value = r.freq;
  gain.gain.setValueAtTime(0.06, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + r.ms / 1000);
  osc.connect(gain).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + r.ms / 1000);
}
