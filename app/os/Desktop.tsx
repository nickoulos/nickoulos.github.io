"use client";

import { useEffect } from "react";
import { useWindows } from "./WindowManager";
import { useIdle } from "../systems/useIdle";
import { DESKTOP_APPS, renderAppBody } from "./registry";
import { DesktopIcon } from "./DesktopIcon";
import { Window } from "./Window";
import { Taskbar } from "./Taskbar";
import { DesktopPet } from "../systems/DesktopPet";
import { Screensaver } from "../systems/Screensaver";
import { AchievementPopup } from "./AchievementPopup";
import { useSecrets } from "../systems/useSecrets";
import { useSoundSafe } from "../systems/useSound";
import { useIsMobile } from "../systems/useIsMobile";

export function Desktop() {
  const { state, open } = useWindows();
  const phase = useIdle();
  const { trigger } = useSecrets();
  const { play } = useSoundSafe();
  const isMobile = useIsMobile();

  // Award the "screensaver" secret the first time the saver appears.
  useEffect(() => {
    if (phase === "screensaver") trigger("screensaver");
  }, [phase, trigger]);

  return (
    <div className="absolute inset-0 bg-[var(--color-win-teal)] overflow-hidden">
      {/* Desktop icons */}
      <div
        className={
          isMobile
            ? "absolute top-3 left-3 right-3 grid grid-cols-3 gap-4"
            : "absolute top-3 left-3 flex flex-col gap-3"
        }
      >
        {DESKTOP_APPS.map((a) => (
          <DesktopIcon
            key={a.appId}
            icon={a.icon}
            label={a.label}
            onOpen={() => { play("open"); open(a.appId, a.label); }}
          />
        ))}
      </div>

      {/* Open windows */}
      {state.windows.map((w) => (
        <Window key={w.id} win={w}>
          {renderAppBody(w)}
        </Window>
      ))}

      {/* Idle life */}
      {phase === "pet" && <DesktopPet />}
      {phase === "screensaver" && <Screensaver />}

      <AchievementPopup />
      <Taskbar />
    </div>
  );
}
