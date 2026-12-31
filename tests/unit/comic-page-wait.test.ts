// The wait for a comic's next page, and how it is called off
// (story/comic/page-wait.ts).
import { describe, expect, it } from "vitest";
import { pageWait } from "../../apps/client/src/story/comic/page-wait";

/** The words' place, as far as they need one. */
const sign = () =>
  ({
    textContent: "",
    classList: { add() {}, remove() {} },
  }) as unknown as HTMLElement;
const turns = () => new Promise((go) => setTimeout(go, 0));

/** A page to wait for, that comes when the test says. */
function page() {
  let come!: () => void;
  let signal!: AbortSignal;
  return {
    ready: (given: AbortSignal) => {
      signal = given;
      return new Promise<void>((go, fail) => {
        come = go;
        given.addEventListener("abort", () => fail(given.reason));
      });
    },
    come: () => come(),
    calledOff: () => signal.aborted,
  };
}

describe("a comic's wait for its next page", () => {
  it("goes on once the page is there", async () => {
    const wait = pageWait(sign());
    const next = page();
    let turned = 0;
    wait.until(next.ready, () => turned++);
    expect(wait.on).toBe(true);
    next.come();
    await turns();
    expect([wait.on, turned]).toEqual([false, 1]);
  });

  it("tells whoever makes the page when the reader goes elsewhere", async () => {
    const wait = pageWait(sign());
    const next = page();
    let turned = 0;
    wait.until(next.ready, () => turned++);
    expect(next.calledOff()).toBe(false);
    wait.over();
    expect([wait.on, next.calledOff()]).toEqual([false, true]);
    next.come();
    await turns();
    expect(turned).toBe(0);
  });
});
