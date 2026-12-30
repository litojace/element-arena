import { EventEmitter } from "node:events";
import type { Page } from "playwright";
import { describe, expect, it } from "vitest";
import { whenBroken } from "../../scripts/series/page";

const page = () => new EventEmitter() as unknown as Page & EventEmitter;

describe("a film's page", () => {
  it("fails the work when it crashes, which would never end", async () => {
    const its = page(),
      broken = whenBroken(its);
    its.emit("crash");
    await expect(broken).rejects.toThrow("The page crashed");
  });
  it("fails it at an error in the page, and says which", async () => {
    const its = page(),
      broken = whenBroken(its);
    its.emit("pageerror", new Error("no such stage"));
    await expect(broken).rejects.toThrow("In the page: no such stage");
  });
});
