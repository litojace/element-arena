import { expect, test, type Browser, type Page } from "@playwright/test";
import { openLobby } from "./helpers";

/**
 * A fighter who wears a wide entrance or victory stands as sharp as any
 * other, and the canvas's room for the scene comes and goes unseen
 * (stage-room.ts; docs/network-performance.md, section 34). The room was
 * there as long as the piece was worn, and a fighter wearing Nova stood at
 * 0.63 canvas pixels a screen pixel on a 13" iPad (22 Dec 2026).
 *
 * Judged on every frame the player sees, from before the scene to after it.
 */
const IPAD =
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15",
  IPHONE =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const DEVICES = [
  { name: 'iPad 13"', width: 1376, height: 1032, dpr: 2, ua: IPAD },
  { name: "iPhone 17 Pro Max", width: 956, height: 440, dpr: 3, ua: IPHONE },
];
type Device = (typeof DEVICES)[number];
const ART = "#lobby-fighter-art";
const WORN = { entrance: "nova-entrance", victory: "galaxy-victory" };

async function open(browser: Browser, d: Device, look: object) {
  const context = await browser.newContext({
    viewport: { width: d.width, height: d.height },
    screen: { width: d.width, height: d.height },
    deviceScaleFactor: d.dpr,
    isMobile: true,
    hasTouch: true,
    userAgent: d.ua,
  });
  const page = await context.newPage();
  await page.addInitScript((look) => {
    Object.defineProperty(Navigator.prototype, "maxTouchPoints", {
      get: () => 5,
    });
    (window as any).__raids = {
      loadout: look,
      clears: 0,
      highestPeril: 0,
      bestSeconds: null,
      titles: [],
      cosmetics: Object.values(look),
    };
  }, look);
  const errors = await openLobby(page);
  await expect(page.locator(ART)).toHaveClass(/is-ready/, { timeout: 60_000 });
  return { context, page, errors };
}

/** One frame of a stage: its canvas, where it shows, and what is on it. */
interface Frame {
  state: string;
  /** Room around the canvas at rest, device pixels. */
  room: number[];
  /** Canvas pixels a screen pixel. */
  sharp: number;
  /** Canvas pixels over the whole screen's. */
  screens: number;
  /** Opaque pixels in the middle of the stage: 0 is a blank frame. */
  ink: number;
  /** Opaque pixels on a canvas edge the screen shows: a scene cut short. */
  cut: number;
  /** Where the canvas at rest stands on the screen (device pixels). */
  at: number[];
}
/** Play `move` and read every frame until `after` ms past its end. */
const watch = (page: Page, stage: string, move: string, ms: number) =>
  page.evaluate(
    async ([stage, move, ms]) => {
      const host = document.querySelector<HTMLElement>(stage)!,
        canvas = host.querySelector<HTMLCanvasElement>(
          ":scope > canvas:not(.lobby-pet)",
        )!,
        dpr = devicePixelRatio,
        frames: Frame[] = [];
      const side = (name: string) =>
        parseFloat(canvas.style.getPropertyValue(`--room-${name}`)) * dpr || 0;
      const read = () => {
        const box = canvas.getBoundingClientRect(),
          room = ["left", "right", "top", "bottom"].map(side),
          own = host.getBoundingClientRect(),
          cx = Math.round((own.left + own.width / 2 - box.left) * dpr),
          cy = Math.round((own.top + own.height * 0.55 - box.top) * dpr),
          { data } = canvas
            .getContext("2d")!
            .getImageData(cx - 40, cy - 40, 80, 80);
        let ink = 0;
        for (let i = 3; i < data.length; i += 4) if (data[i] > 200) ink++;
        let cut = 0;
        const edge = (x: number, y: number, w: number, h: number) => {
          const left = box.left + x / dpr,
            top = box.top + y / dpr;
          if (
            left + w / dpr <= 0 ||
            left >= innerWidth ||
            top + h / dpr <= 0 ||
            top >= innerHeight
          )
            return;
          const line = canvas.getContext("2d")!.getImageData(x, y, w, h).data;
          for (let i = 3; i < line.length; i += 4) if (line[i] > 40) cut++;
        };
        edge(0, 0, canvas.width, 1);
        edge(0, canvas.height - 1, canvas.width, 1);
        edge(0, 0, 1, canvas.height);
        edge(canvas.width - 1, 0, 1, canvas.height);
        frames.push({
          cut,
          state: host.dataset.rigState ?? "",
          room,
          sharp: canvas.width / (box.width * dpr),
          screens:
            (canvas.width * canvas.height) /
            (innerWidth * innerHeight * dpr * dpr),
          ink,
          at: [box.left * dpr + room[0], box.top * dpr + room[2]],
        });
      };
      const frame = () => new Promise((done) => requestAnimationFrame(done));
      for (let i = 0; i < 5; i++) {
        await frame();
        read();
      }
      (window as any).__lobbyPreview.play(move, ms);
      const end = performance.now() + (ms as number) + 6000;
      let still = 0;
      while (performance.now() < end && still < 5) {
        await frame();
        read();
        const f = frames.at(-1)!;
        still =
          f.state === "idle" && f.room.every((r) => !r) && frames.length > 12
            ? still + 1
            : 0;
      }
      return frames;
    },
    [stage, move, ms] as const,
  );

for (const d of DEVICES)
  for (const [move, piece] of [
    ["wave", WORN.entrance],
    ["victory", WORN.victory],
  ])
    test(`${piece} plays in full and the fighter stays sharp and still on an ${d.name}`, async ({
      browser,
    }) => {
      const { context, page, errors } = await open(browser, d, WORN);
      const frames = await watch(page, ART, move, 2000);
      const told = JSON.stringify(frames.slice(0, 8));
      // At rest before and after: no room, and the screen's own pixels.
      for (const f of [frames[0], frames.at(-1)!]) {
        expect(f.room, told).toEqual([0, 0, 0, 0]);
        expect(f.sharp, told).toBeCloseTo(1, 3);
      }
      // From the move's very first frame the scene had its room: to both of
      // the screen's sides, and no more canvas than a little past the screen.
      const playing = frames.filter((f) => f.state === move);
      expect(playing.length, told).toBeGreaterThan(5);
      for (const f of playing) {
        for (const side of f.room.slice(0, 2))
          expect(side, JSON.stringify(f)).toBeGreaterThan(100);
        expect(f.screens, JSON.stringify(f)).toBeLessThan(1.25);
      }
      // No frame blank, softer or out of place.
      for (const f of frames) {
        expect(f.sharp, JSON.stringify(f)).toBeCloseTo(1, 3);
        expect(f.ink, JSON.stringify(f)).toBeGreaterThan(300);
        expect(f.cut, JSON.stringify(f)).toBe(0);
        f.at.forEach((v, i) =>
          expect(Math.abs(v - frames[0].at[i]), JSON.stringify(f)).toBeLessThan(
            0.02,
          ),
        );
      }
      expect(errors).toEqual([]);
      await context.close();
    });
