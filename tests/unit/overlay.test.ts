import { afterEach, expect, it, vi } from "vitest";
import {
  fillLiveCountdown,
  OVERLAY_MARKS,
  setOverlayMarks,
  setOverlayMarkup,
} from "../../apps/client/src/overlay";
import { fakeClassList } from "../helpers/class-list";
afterEach(() => vi.unstubAllGlobals());
it("preserves button content across snapshots until the overlay state changes", () => {
  let writes = 0,
    html = "";
  const element = {
    get innerHTML() {
      return html;
    },
    set innerHTML(value: string) {
      writes++;
      html = value;
    },
  } as HTMLElement;
  const ready = '<button id="instructions-ready">I’m ready</button>';
  setOverlayMarkup(element, ready);
  for (let i = 0; i < 30; i++)
    expect(setOverlayMarkup(element, ready)).toBe(false);
  expect(writes).toBe(1);
  expect(setOverlayMarkup(element, "Waiting for opponent…")).toBe(true);
  setOverlayMarkup(element, "");
  setOverlayMarkup(element, "");
  expect(writes).toBe(3);
});

it("preserves a scrolling instruction panel and focus across live updates, resetting for a new screen", () => {
  let html = "",
    position = 0,
    scrollWrites = 0;
  const button = { id: "ready", hasAttribute: () => false, focus: vi.fn() };
  const scroller = {
    get scrollTop() {
      return position;
    },
    set scrollTop(value: number) {
      position = value;
      scrollWrites++;
    },
  };
  const element = {
    dataset: {},
    contains: (node: unknown) => node === button,
    querySelector: () => (html ? scroller : null),
    get innerHTML() {
      return html;
    },
    set innerHTML(value: string) {
      html = value;
      position = 0;
    },
  } as unknown as HTMLElement;
  vi.stubGlobal("document", {
    activeElement: button,
    getElementById: () => button,
  });
  setOverlayMarkup(element, "Instructions and Ready", "briefing");
  position = 120;
  scrollWrites = 0;
  for (let i = 0; i < 10; i++)
    setOverlayMarkup(element, "Instructions and Ready", "briefing");
  expect(scrollWrites).toBe(0);
  setOverlayMarkup(element, "Instructions and Waiting", "briefing");
  expect(position).toBe(120);
  expect(button.focus).toHaveBeenLastCalledWith({ preventScroll: true });
  setOverlayMarkup(element, "Match results", "finished");
  expect(position).toBe(0);
});

// The battle overlay's marks have one writer, which states all of them at
// each write. PvP and the raid each used to toggle the marks they knew: a
// raid won and left from its results kept raid-victory-reveal (the overlay
// invisible for 2.4 s whenever it shows), so every PvP battle after it
// showed the court before the Reveal (owner, 16 Dec 2026); a raid left
// during its rites kept body's raid-rites-open, the HUD and controls hidden.
it("states every overlay mark at each write, so no mode's marks outlive it", () => {
  const overlay = { classList: fakeClassList() };
  const body = { classList: fakeClassList() };
  vi.stubGlobal("document", { body });
  const element = overlay as unknown as HTMLElement;
  const marks = () => [...overlay.classList.names].sort();

  // A raid's rites, then its clear.
  setOverlayMarks(element, { "is-rites": true });
  expect(marks()).toEqual(["is-rites"]);
  expect(body.classList.contains("raid-rites-open")).toBe(true);
  setOverlayMarks(element, { "is-sheet": true, "raid-victory-reveal": true });
  expect(marks()).toEqual(["is-sheet", "raid-victory-reveal"]);
  expect(body.classList.contains("raid-rites-open")).toBe(false);

  // The next room is a PvP match: its Reveal, and nothing of the raid's.
  setOverlayMarks(element, { "is-reveal": true, "is-countdown": false });
  expect(marks()).toEqual(["is-reveal"]);

  // The same marks again, 30 times a second: nothing is written.
  const written = overlay.classList.writes + body.classList.writes;
  for (let i = 0; i < 30; i++) setOverlayMarks(element, { "is-reveal": true });
  expect(overlay.classList.writes + body.classList.writes).toBe(written);

  // From any mark, the fight's bare court.
  for (const mark of OVERLAY_MARKS) {
    setOverlayMarks(element, { [mark]: true });
    expect(marks()).toEqual([mark]);
    setOverlayMarks(element, {});
    expect(marks()).toEqual([]);
    expect(body.classList.names.size).toBe(0);
  }
});

// Only overlay.ts writes these marks: a module that toggles one itself
// knows only its own, and leaves it behind for the next mode.
it("no other client module writes an overlay mark", async () => {
  const { readdirSync, readFileSync } = await import("node:fs");
  const root = "apps/client/src";
  const writes = new RegExp(
    `classList\\.(?:add|remove|toggle)\\([^)]*["'\`](?:${[...OVERLAY_MARKS, "raid-rites-open"].join("|")})["'\`]`,
    "s",
  );
  const found = (readdirSync(root, { recursive: true }) as string[])
    .filter((f) => f.endsWith(".ts") && f !== "overlay.ts")
    .filter((f) => writes.test(readFileSync(`${root}/${f}`, "utf8")));
  expect(found).toEqual([]);
});

it("counts a hair over a whole second as that second", () => {
  const slot = { textContent: "" };
  const root = { querySelectorAll: () => [slot] } as unknown as HTMLElement;
  const shown = (seconds: number) => {
    fillLiveCountdown(root, seconds);
    return slot.textContent;
  };
  // The clock is a sum of ticks: 5 s left can read 5.000000000001.
  expect(shown(5.000000000001)).toBe("5");
  expect(shown(5.01)).toBe("6");
  expect(shown(4.99)).toBe("5");
  expect(shown(0)).toBe("1");
});
