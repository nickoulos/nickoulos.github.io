export interface SecretDef {
  id: string;
  title: string;   // shown in the achievement popup
  hint: string;
}

export const ALL_SECRETS: SecretDef[] = [
  { id: "monitor-brand", title: "Curious Clicker", hint: "You clicked the monitor brand." },
  { id: "mystery-file", title: "Forbidden Knowledge", hint: "You opened the ??? file." },
  { id: "screensaver", title: "Patience", hint: "You watched the screensaver." },
  { id: "start-credits", title: "Backstage Pass", hint: "You found the credits." },
];

export type SecretsState = {
  found: Record<string, true>;
};

export const initialSecretsState: SecretsState = { found: {} };

export function triggerSecret(
  state: SecretsState,
  id: string
): { state: SecretsState; newlyFound: boolean; def?: SecretDef } {
  const def = ALL_SECRETS.find((s) => s.id === id);
  if (!def) return { state, newlyFound: false };
  if (state.found[id]) return { state, newlyFound: false, def };
  return {
    state: { found: { ...state.found, [id]: true } },
    newlyFound: true,
    def,
  };
}

export function secretCount(state: SecretsState): number {
  return Object.keys(state.found).length;
}
