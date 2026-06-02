import { describe, it, expect } from "vitest";
import { initialSecretsState, triggerSecret, secretCount, ALL_SECRETS } from "./secrets";

describe("secrets", () => {
  it("starts empty", () => {
    expect(secretCount(initialSecretsState)).toBe(0);
  });

  it("triggering a known secret records it and reports newly-found", () => {
    const id = ALL_SECRETS[0].id;
    const { state, newlyFound } = triggerSecret(initialSecretsState, id);
    expect(newlyFound).toBe(true);
    expect(secretCount(state)).toBe(1);
  });

  it("triggering the same secret twice is idempotent", () => {
    const id = ALL_SECRETS[0].id;
    let r = triggerSecret(initialSecretsState, id);
    r = triggerSecret(r.state, id);
    expect(r.newlyFound).toBe(false);
    expect(secretCount(r.state)).toBe(1);
  });

  it("ignores an unknown secret id", () => {
    const { state, newlyFound } = triggerSecret(initialSecretsState, "nope");
    expect(newlyFound).toBe(false);
    expect(secretCount(state)).toBe(0);
  });
});
