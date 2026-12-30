import { afterEach, expect, it, vi } from "vitest";
import { RaidArena } from "../../apps/server/src/raid";
import { renderRaidUI } from "../../apps/client/src/raid-ui";
import { fakeClassList } from "../helpers/class-list";

// What the results draw is theirs to test; the marks round them are here.
vi.mock("../../apps/client/src/results/screen/results-screen", () => ({
  showResults: () => {},
}));
afterEach(() => vi.unstubAllGlobals());
it("preserves raid choices during countdown and teammate picks, but redraws changed offers", () => {
  let writes = 0,
    html = "";
  const timer = { textContent: "" };
  const unit = { textContent: "" };
  const overlay = {
    style: {},
    dataset: {},
    classList: fakeClassList(),
    get innerHTML() {
      return html;
    },
    set innerHTML(value: string) {
      html = value;
      writes++;
    },
    querySelector: () => null,
    querySelectorAll: (selector: string) =>
      selector === ".live-number"
        ? [timer]
        : selector === ".live-unit"
          ? [unit]
          : [],
  };
  const hud = {
    innerHTML: "",
    firstElementChild: null,
    querySelectorAll: () => [],
  };
  vi.stubGlobal("document", {
    body: { classList: fakeClassList() },
    getElementById: (id: string) =>
      id === "raid-hud" ? hud : id === "arena-overlay" ? overlay : null,
  });
  const a = new RaidArena("TEST");
  a.add("hero", "Hero");
  a.add("friend", "Friend");
  a.start();
  a.acknowledgeInstructions("hero");
  a.acknowledgeInstructions("friend");
  const render = (remaining: number) =>
    renderRaidUI({ ...a.snapshot(), remaining }, a.heroes()[0], async () => {});
  render(15);
  const initial = html;
  for (let seconds = 14; seconds >= 1; seconds--) render(seconds);
  // The seconds as one big number and its unit, written in place.
  expect([timer.textContent, unit.textContent]).toEqual(["1", "second"]);
  expect(html).toBe(initial);
  expect(writes).toBe(1);
  expect(html).toContain("data-raid-rite");
  a.pickRite("friend", a.raid.offers.friend[0]);
  render(1);
  expect(writes).toBe(1);
  a.raid.offers.hero = [];
  render(1);
  expect(writes).toBe(2);
  expect(html).toContain("Rites locked in");
});

it.each(["briefing", "intermission"])(
  "leaves native scrolling untouched on repeated %s snapshots and restores it only after a redraw",
  (phase) => {
    let html = "",
      position = 0,
      scrollWrites = 0;
    const scroller = {
      get scrollTop() {
        return position;
      },
      set scrollTop(value: number) {
        position = value;
        scrollWrites++;
      },
      contains: () => false,
    };
    const card = { scrollTop: 0, contains: () => false };
    const overlay = {
      style: {},
      dataset: {},
      classList: fakeClassList(),
      get innerHTML() {
        return html;
      },
      set innerHTML(value: string) {
        html = value;
        position = 0;
      },
      querySelector: (selector: string) =>
        !html
          ? null
          : selector === ".raid-overlay, .rc-card, .rites-screen"
            ? card
            : // The briefing scrolls its panel body
              // (.rc-body); the rites screen scrolls its tiles (only with a
              // large text size).
              selector === ".rc-body" && phase !== "intermission"
              ? scroller
              : selector ===
                    ".rites-screen > :is(.choice-cards, .raid-rite-options)" &&
                  phase === "intermission"
                ? scroller
                : null,
      querySelectorAll: () => [],
    };
    const hud = {
      innerHTML: "",
      firstElementChild: null,
      querySelectorAll: () => [],
    };
    vi.stubGlobal("document", {
      body: { classList: fakeClassList() },
      getElementById: (id: string) =>
        id === "raid-hud" ? hud : id === "arena-overlay" ? overlay : null,
    });
    const a = new RaidArena("SCROLL");
    a.add("hero", "Hero");
    a.start();
    if (phase === "intermission") a.acknowledgeInstructions("hero");
    const render = () =>
      renderRaidUI(a.snapshot(), a.heroes()[0], async () => {});
    render();
    scrollWrites = 0;
    // Simulate the browser moving the native scroller during a touch gesture.
    for (let i = 1; i <= 10; i++) {
      position = i * 12;
      render();
    }
    expect(position).toBe(120);
    expect(scrollWrites).toBe(0);
    if (phase === "briefing") a.instructionsReady.push("hero");
    else if (phase === "intermission") a.raid.offers.hero = [];
    else a.heroes()[0].ready = !a.heroes()[0].ready;
    render();
    expect(position).toBe(120);
    // The briefing's ready button lives in its own slot (briefing-ready.ts):
    // being ready redraws only the button, and the card, scroll and all,
    // stays as it is. The results and the rites are drawn again, their
    // scroll put back once.
    expect(scrollWrites).toBe(phase === "briefing" ? 0 : 1);
  },
);

// The raid states every mark of the overlay at each write (overlay.ts
// setOverlayMarks): a clear's results wait for the boss's fall
// (raid-victory-reveal) only while they show, the rites hide the HUD
// (body's raid-rites-open) only while they show, and a mark another mode
// left there (PvP's Reveal) is gone at the raid's first write.
it("marks the overlay for a clear only while its results show, and drops what another mode left", () => {
  const overlay = {
    style: {},
    dataset: {},
    // As a PvP match left during its Reveal leaves it.
    classList: fakeClassList("is-reveal"),
    innerHTML: "",
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  const body = { classList: fakeClassList() };
  const hud = {
    innerHTML: "",
    firstElementChild: null,
    querySelectorAll: () => [],
  };
  vi.stubGlobal("document", {
    body,
    getElementById: (id: string) =>
      id === "raid-hud" ? hud : id === "arena-overlay" ? overlay : null,
  });
  const a = new RaidArena("MARKS");
  a.add("hero", "Hero");
  a.start();
  const render = () =>
    renderRaidUI(a.snapshot(), a.heroes()[0], async () => {});
  const marks = () => [...overlay.classList.names].sort();
  render();
  expect(marks()).toEqual(["is-sheet"]);
  // The rites: the whole screen, the HUD aside.
  a.acknowledgeInstructions("hero");
  expect(a.phase).toBe("intermission");
  render();
  expect(marks()).toEqual(["is-rites"]);
  expect(body.classList.contains("raid-rites-open")).toBe(true);
  // The clear.
  a.endRound(0);
  render();
  expect(marks()).toEqual(["is-results", "raid-victory-reveal"]);
  expect(body.classList.contains("raid-rites-open")).toBe(false);
  // The reward status arriving redraws the results: the mark is not
  // written again (taking it off and on would start the wait afresh).
  const written = overlay.classList.writes;
  a.raid.rewardStatus = "saved";
  render();
  expect(overlay.classList.writes).toBe(written);
  // Run again: a new briefing, no wait.
  a.start();
  render();
  expect(marks()).toEqual(["is-sheet"]);
});
