"use client";

import { WindowManagerProvider } from "./os/WindowManager";
import { SoundProvider } from "./systems/useSound";
import { SecretsProvider } from "./systems/useSecrets";
import { CrtFrame } from "./os/CrtFrame";
import { Desktop } from "./os/Desktop";

export default function Page() {
  return (
    <SoundProvider>
      <SecretsProvider>
        <WindowManagerProvider>
          <CrtFrame>
            <Desktop />
          </CrtFrame>
        </WindowManagerProvider>
      </SecretsProvider>
    </SoundProvider>
  );
}
