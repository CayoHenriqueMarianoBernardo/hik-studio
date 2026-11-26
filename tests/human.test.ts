import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

let mod: typeof import("@/server/security/human");

beforeAll(async () => {
  process.env.SESSION_SECRET = "x".repeat(40);
  delete process.env.TURNSTILE_SECRET_KEY;
  mod = await import("@/server/security/human");
});

describe("trava de tempo assinada", () => {
  const t0 = 1_800_000_000_000;

  it("aceita envio humano (depois de alguns segundos)", () => {
    expect(mod.checkFormStamp(mod.issueFormStamp(t0), t0 + 8_000)).toBe(true);
  });

  it("recusa envio rápido demais (robô)", () => {
    expect(mod.checkFormStamp(mod.issueFormStamp(t0), t0 + 500)).toBe(false);
  });

  it("recusa carimbo velho (reaproveitado)", () => {
    expect(mod.checkFormStamp(mod.issueFormStamp(t0), t0 + 7 * 3600_000)).toBe(false);
  });

  it("recusa carimbo forjado ou adulterado", () => {
    const [, mac] = mod.issueFormStamp(t0).split(".");
    expect(mod.checkFormStamp(`${t0 - 60_000}.${mac}`, t0 + 8_000)).toBe(false);
    expect(mod.checkFormStamp(`${t0}.abc`, t0 + 8_000)).toBe(false);
    expect(mod.checkFormStamp(undefined, t0)).toBe(false);
    expect(mod.checkFormStamp("x".repeat(500), t0)).toBe(false);
  });

  it("campo-armadilha preenchido bloqueia", async () => {
    expect(await mod.humanCheckError({ stamp: mod.issueFormStamp(Date.now() - 10_000), turnstile: "", honeypot: "spam" })).toBe("Envio bloqueado.");
  });

  it("sem chave do Turnstile, passa só com carimbo válido", async () => {
    expect(await mod.humanCheckError({ stamp: mod.issueFormStamp(Date.now() - 10_000), turnstile: "" })).toBeNull();
  });
});
