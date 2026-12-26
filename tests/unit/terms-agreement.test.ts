import { beforeEach, expect, it, vi } from "vitest";
import type { TermsStanding } from "../../packages/shared/src/terms";

// When the game asks a player to agree to the Terms
// (apps/client/src/legal/terms-agreement.ts).
const V1 = "2027-01-15";
const V2 = "2027-06-01";
let published: string | null;
vi.mock("../../apps/client/src/legal/terms-page", () => ({
  termsUrl: () => (published ? "https://example.test/terms.html" : null),
}));
type Module = typeof import("../../apps/client/src/legal/terms-agreement");
let m: Module;
/** What the server says; a function to make it slow or fail. */
let standing: () => Promise<TermsStanding>;
let calls: [string, unknown?][];
const api = async (path: string, body?: unknown) => {
  calls.push(body === undefined ? [path] : [path, body]);
  return body === undefined ? standing() : { ok: true };
};
/** The game opened again: the module's memory is new, the device's isn't. */
async function launch() {
  vi.resetModules();
  m = await import("../../apps/client/src/legal/terms-agreement");
}
beforeEach(async () => {
  published = V1;
  calls = [];
  standing = async () => ({ version: V1, agreed: null });
  const kept = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => kept.get(k) ?? null,
    setItem: (k: string, v: string) => void kept.set(k, v),
    removeItem: (k: string) => void kept.delete(k),
  });
  await launch();
});

it("waits for the server's word, asks, and is settled by a yes", async () => {
  expect(m.termsStage("ana")).toBe("asking");
  await m.askTermsStanding("ana", api);
  expect(m.termsStage("ana")).toBe("due");
  await m.agreeToTerms("ana", api);
  expect(calls.at(-1)).toEqual(["/api/account/terms", { version: V1 }]);
  expect(m.termsStage("ana")).toBe("settled");
  // The next start doesn't even wait.
  await launch();
  expect(m.termsStage("ana")).toBe("settled");
  // Another player on this device is asked for themselves.
  expect(m.termsStage("ben")).toBe("asking");
});

it("does nothing at all while no page is published", async () => {
  published = null;
  expect(m.termsStage("ana")).toBe("settled");
  await m.askTermsStanding("ana", api);
  expect(calls).toEqual([]);
});

it("never keeps anyone out: an older server, no network, a slow answer", async () => {
  standing = async () => {
    throw new Error("404");
  };
  await m.askTermsStanding("ana", api);
  expect(m.termsStage("ana")).toBe("settled");
  await launch();
  // Asked again at the next start.
  expect(m.termsStage("ana")).toBe("asking");
  vi.useFakeTimers();
  standing = () => new Promise(() => {});
  const slow = m.askTermsStanding("ana", api);
  await vi.advanceTimersByTimeAsync(10_000);
  await slow;
  vi.useRealTimers();
  expect(m.termsStage("ana")).toBe("settled");
});

it("a new version found during a visit is asked about at the next start", async () => {
  await m.askTermsStanding("ana", api);
  await m.agreeToTerms("ana", api);
  await launch();
  standing = async () => ({ version: V2, agreed: V1 });
  await m.askTermsStanding("ana", api);
  expect(m.termsStage("ana")).toBe("settled");
  await launch();
  expect(m.termsStage("ana")).toBe("asking");
  await m.askTermsStanding("ana", api);
  expect(m.termsStage("ana")).toBe("due");
  await m.agreeToTerms("ana", api);
  expect(calls.at(-1)).toEqual(["/api/account/terms", { version: V2 }]);
});

it("a match under way comes first, for the whole visit", async () => {
  m.leaveTermsForNextStart("ana");
  await m.askTermsStanding("ana", api);
  expect(m.termsStage("ana")).toBe("settled");
  await launch();
  expect(m.termsStage("ana")).toBe("asking");
});

it("another player signing in meanwhile gets their own answer", async () => {
  let late = (_: TermsStanding) => {};
  standing = () => new Promise((resolve) => (late = resolve));
  const first = m.askTermsStanding("ana", api);
  standing = async () => ({ version: V1, agreed: null });
  await m.askTermsStanding("ben", api);
  late({ version: V1, agreed: V1 });
  await first;
  expect(m.termsStage("ben")).toBe("due");
});

it("a refused yes keeps asking, with the version the server has now", async () => {
  await m.askTermsStanding("ana", api);
  standing = async () => ({ version: V2, agreed: null });
  const refuse = async (path: string, body?: unknown) => {
    if (body) throw new Error("The terms have changed. Try again.");
    return api(path);
  };
  await expect(m.agreeToTerms("ana", refuse)).rejects.toThrow("changed");
  expect(m.termsStage("ana")).toBe("due");
  await m.agreeToTerms("ana", api);
  expect(calls.at(-1)).toEqual(["/api/account/terms", { version: V2 }]);
});
