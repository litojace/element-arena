import { expect, test, type Browser, type Page } from "@playwright/test";
import { openLobby } from "./helpers";
import { readFrames } from "./painted-frames";

/**
 * A fighter who wears a wide entrance or victory stands as sharp as any
 * other: the scene plays on a canvas of its own behind the fighter's, only
 * while it draws (scene-canvas.ts; docs/network-performance.md, section 34).
 * One canvas used to hold both for as long as the piece was worn, and a
 * fighter wearing Nova stood at 0.63 canvas pixels a screen pixel on a 13"
 * iPad (22 Dec 2026).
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
/** The least of its canvas a standing or leaping fighter fills. */
const DRAWN = 0.05;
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
  await readFrames(page);
  return { context, page, errors };
}

/** One frame of a stage: the fighter's canvas, and the scene's if there. */
interface Frame {
  state: string;
  /** The fighter's canvas: its pixels, and where it shows (device px). */
  fighter: number[];
  /** Its canvas pixels a screen pixel. */
  sharp: number;
  /** How much of the fighter's canvas is drawn (0: a blank frame). */
  drawn: number;
  scene?: {
    /** Canvas pixels over the whole screen's. */
    screens: number;
    /** Pixels it drew on, of a coarse grid. */
    ink: number;
    /** Opaque pixels on an edge the screen shows: a scene cut short. */
    cut: number;
  };
}
/** Play `move` for `ms` and read every frame until the scene is gone. */
const watch = (page: Page, move: string, ms: number) =>
  page.evaluate(
    async ([stage, move, ms]) => {
      const host = document.querySelector<HTMLElement>(stage)!,
        fighter = host.querySelector<HTMLCanvasElement>(":scope > canvas")!,
        dpr = devicePixelRatio,
        frames: Frame[] = [];
      const opaque = (data: Uint8ClampedArray, over: number, step = 1) => {
        let n = 0;
        for (let i = 3; i < data.length; i += 4 * step) if (data[i] > over) n++;
        return n;
      };
      const readScene = (c: HTMLCanvasElement) => {
        const box = c.getBoundingClientRect(),
          g = c.getContext("2d")!,
          { width: w, height: h } = c,
          line = (shows: boolean, ...at: [number, number, number, number]) =>
            shows ? opaque(g.getImageData(...at).data, 40) : 0;
        return {
          screens: (w * h) / (innerWidth * innerHeight * dpr * dpr),
          ink: opaque(g.getImageData(0, 0, w, h).data, 0, 97),
          cut:
            line(box.top > 0, 0, 0, w, 1) +
            line(box.bottom < innerHeight, 0, h - 1, w, 1) +
            line(box.left > 0, 0, 0, 1, h) +
            line(box.right < innerWidth, w - 1, 0, 1, h),
        };
      };
      const read = () => {
        const box = fighter.getBoundingClientRect(),
          scene =
            host.parentElement!.querySelector<HTMLCanvasElement>(
              ".stage-scene",
            );
        frames.push({
          state: host.dataset.rigState ?? "",
          fighter: [
            fighter.width,
            fighter.height,
            box.left * dpr,
            box.top * dpr,
            box.width * dpr,
            box.height * dpr,
          ],
          sharp: fighter.width / (box.width * dpr),
          drawn: (window as any).__drawnOn(fighter),
          ...(scene ? { scene: readScene(scene) } : {}),
        });
      };
      const frame = () => new Promise((done) => requestAnimationFrame(done));
      for (let i = 0; i < 5; i++) {
        await frame();
        read();
      }
      (window as any).__lobbyPreview.play(move, ms);
      const end = performance.now() + (ms as number) + 8000;
      let still = 0;
      while (performance.now() < end && still < 5) {
        await frame();
        read();
        const f = frames.at(-1)!;
        still =
          f.state === "idle" && !f.scene && frames.length > 12 ? still + 1 : 0;
      }
      return frames;
    },
    [ART, move, ms] as const,
  );

for (const d of DEVICES)
  for (const [move, piece] of [
    ["wave", WORN.entrance],
    ["victory", WORN.victory],
  ])
    test(`${piece} plays in full behind a fighter that stays sharp and still on an ${d.name}`, async ({
      browser,
    }) => {
      const { context, page, errors } = await open(browser, d, WORN);
      const frames = await watch(page, move, 2000);
      // The fighter's canvas: the screen's own pixels, never blank, never
      // resized or moved.
      for (const f of frames) {
        const told = JSON.stringify(f);
        expect(f.sharp, told).toBeCloseTo(1, 3);
        expect(f.drawn, told).toBeGreaterThan(DRAWN);
        expect(f.fighter, told).toEqual(frames[0].fighter);
      }
      // The scene's: only while it plays, no more of it than a little past
      // the screen, and nothing cut at an edge the player sees.
      expect(frames[0].scene).toBeUndefined();
      expect(frames.at(-1)!.scene).toBeUndefined();
      const scenes = frames.flatMap((f) => (f.scene ? [f.scene] : []));
      expect(scenes.length).toBeGreaterThan(5);
      expect(Math.max(...scenes.map((s) => s.ink))).toBeGreaterThan(1000);
      for (const s of scenes) {
        expect(s.screens, JSON.stringify(s)).toBeLessThan(1.25);
        expect(s.cut, JSON.stringify(s)).toBe(0);
      }
      expect(errors).toEqual([]);
      await context.close();
    });

test("no scene's canvas is left with Reduce motion on, or by a fighter who leaves mid-scene", async ({
  browser,
}) => {
  const { context, page, errors } = await open(browser, DEVICES[1], WORN);
  const scene = page.locator(".stage-scene");
  // After an arrow the stage keeps its ready mark while the next fighter is
  // posed, and refuses a move until then: ask until it takes it.
  const play = () =>
    expect
      .poll(() =>
        page.evaluate(() => (window as any).__lobbyPreview.play("wave", 6000)),
      )
      .toBe(true);
  await play();
  await expect(scene).toHaveCount(1);
  // The arrows: another fighter, standing.
  await page.locator("[data-lobby-step='1']").first().click();
  await expect(scene).toHaveCount(0);
  await expect(page.locator(ART)).toHaveClass(/is-ready/);
  await play();
  await expect(scene).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(scene).toHaveCount(0);
  expect(errors).toEqual([]);
  await context.close();
});

/** The game's own module, as the page loaded it. */
const SCENES = `/@fs${process.cwd()}/apps/client/src/skins/signature/index.ts`;

test("what a scene throws in front of the fighter goes on past the fighter's canvas", async ({
  browser,
}) => {
  const { context, page, errors } = await open(browser, DEVICES[0], WORN);
  // Nova with one flat see-through bar in front of the fighter, wider than
  // the fighter's canvas: any piece's front layer takes the same way, and a
  // flat one shows a gap or an overlap where it crosses the edge.
  await page.evaluate(async (url) => {
    const { SIGNATURE_ENTRANCES } = await import(url);
    SIGNATURE_ENTRANCES["nova-entrance"].draw = (
      _behind: unknown,
      x: number,
      y: number,
      sc: number,
      _t: number,
      front: any,
    ) =>
      front
        .fillStyle(0xffffff, 0.5)
        .fillRect(x - 110 * sc, y - 40 * sc, 220 * sc, 30 * sc);
    (window as any).__lobbyPreview.play("wave", 6000);
  }, SCENES);
  await expect(page.locator(".stage-scene")).toBeAttached();
  // The picture as the player sees it: both canvases over black, along the
  // bar's middle, 60 screen pixels to each side of the fighter's left edge.
  const across = await page.evaluate(async (stage) => {
    for (let i = 0; i < 5; i++)
      await new Promise((done) => requestAnimationFrame(done));
    const host = document.querySelector(stage)!,
      scene =
        host.parentElement!.querySelector<HTMLCanvasElement>(".stage-scene")!,
      fighter = host.querySelector<HTMLCanvasElement>(":scope > canvas")!,
      f = fighter.getBoundingClientRect(),
      dpr = devicePixelRatio,
      left = Math.round(f.left * dpr),
      column = (c: HTMLCanvasElement, x: number, w: number) => {
        const b = c.getBoundingClientRect(),
          k = c.width / b.width,
          kind = c.getContext("2d")!;
        return kind.getImageData(
          Math.round((x / dpr - b.left) * k),
          0,
          Math.max(1, Math.round((w / dpr) * k)),
          c.height,
        );
      };
    // The bar's middle row, found just inside the fighter's canvas.
    const strip = column(fighter, left + 4, 1),
      rows: number[] = [];
    for (let y = 0; y < strip.height; y++)
      if (strip.data[y * strip.width * 4 + 3] > 100) rows.push(y);
    const top = f.top + (rows[rows.length >> 1] / fighter.height) * f.height;
    const shot = document.createElement("canvas");
    shot.width = 120;
    shot.height = 1;
    const g = shot.getContext("2d")!;
    g.fillStyle = "#000";
    g.fillRect(0, 0, 120, 1);
    for (const c of [scene, fighter]) {
      const b = c.getBoundingClientRect();
      g.drawImage(
        c,
        b.left * dpr - left + 60,
        -(top - b.top) * dpr,
        b.width * dpr,
        b.height * dpr,
      );
    }
    const { data } = g.getImageData(0, 0, 120, 1);
    return {
      rows: rows.length,
      light: Array.from(data).filter((_, i) => i % 4 === 0),
    };
  }, ART);
  expect(across.rows).toBeGreaterThan(20);
  const told = across.light.join(" ");
  // For the record: how far the edge is from its limit on this machine.
  console.log("SCENE_SEAM", across.light.slice(56, 65).join(" "));
  // White at half over black, on both sides. At the edge itself a pixel or
  // two may mix the two canvases' samples, never as a gap or a bright line.
  for (const [i, v] of across.light.entries())
    expect(Math.abs(v - 128), `${i}: ${told}`).toBeLessThan(
      Math.abs(i - 60) > 2 ? 6 : 48,
    );
  expect(errors).toEqual([]);
  await context.close();
});

for (const d of DEVICES)
  test(`friends join and leave while scenes play: no champion blinks, no scene is cut or left behind, on an ${d.name}`, async ({
    browser,
  }) => {
    test.setTimeout(150_000);
    const { context, page, errors } = await open(browser, d, WORN);
    // In each frame, as it is painted: every champion on show is drawn
    // (making room for a friend resizes its canvas, which empties it), and
    // every scene's canvas against its fighter's, with the opaque pixels on
    // its edges the screen shows.
    await page.evaluate((least) => {
      const w = window as any;
      w.__scenes = { most: 0, apart: 0, cut: [], blank: [] };
      w.__eachFrame(() => {
        const scenes = [
          ...document.querySelectorAll<HTMLCanvasElement>(".stage-scene"),
        ];
        for (const c of document.querySelectorAll<HTMLCanvasElement>(
          ".lobby-party .is-ready > canvas",
        )) {
          if (w.__drawnOn(c) < least)
            w.__scenes.blank.push(
              c.parentElement!.dataset.previewChampion ?? "?",
            );
        }
        w.__scenes.most = Math.max(w.__scenes.most, scenes.length);
        for (const c of scenes) {
          const box = c.getBoundingClientRect(),
            fighter = c
              .closest("figure")!
              .querySelector<HTMLElement>(".is-ready > canvas")!,
            own = fighter.getBoundingClientRect(),
            // The row scales its stages while it makes room for a friend.
            scale = own.width / parseFloat(getComputedStyle(fighter).width),
            room = (side: string) =>
              parseFloat(c.style.getPropertyValue(`--room-${side}`)) * scale,
            g = c.getContext("2d")!,
            { width: cw, height: ch } = c;
          w.__scenes.apart = Math.max(
            w.__scenes.apart,
            Math.abs(box.left + room("left") - own.left),
            Math.abs(box.top + room("top") - own.top),
          );
          const line = (shows: boolean, name: string, ...at: number[]) => {
            if (!shows) return;
            const { data } = g.getImageData(at[0], at[1], at[2], at[3]);
            let ink = 0;
            for (let i = 3; i < data.length; i += 4) if (data[i] > 40) ink++;
            if (ink) w.__scenes.cut.push(`${name} ${ink}`);
          };
          line(box.top > 0, "top", 0, 0, cw, 1);
          line(box.bottom < innerHeight, "bottom", 0, ch - 1, cw, 1);
          line(box.left > 0, "left", 0, 0, 1, ch);
          line(box.right < innerWidth, "right", cw - 1, 0, 1, ch);
        }
      });
    }, DRAWN);
    const party = (
      friends: { name: string; character: string; look: object }[],
    ) =>
      page.evaluate(
        ([me, friends]) =>
          (window as any).__sock.fire("party", {
            code: "PARTYR",
            leader: me,
            members: [
              { id: me, name: "tester", character: "voltkit" },
              ...(friends as { name: string }[]).map((f) => ({
                id:
                  `${f.name.charCodeAt(0)}`.padStart(8, "4") +
                  "-4444-4444-8444-444444444444",
                ...f,
              })),
            ],
          }),
        ["11111111-1111-4111-8111-111111111111", friends] as const,
      );
    const [ana, bo, cy] = [
      {
        name: "Ana",
        character: "tidefin",
        look: { entrance: "nova-entrance" },
      },
      {
        name: "Bo",
        character: "lumoth",
        look: { entrance: "galaxy-entrance" },
      },
      {
        name: "Cy",
        character: "cindrake",
        look: { entrance: "borealis-entrance" },
      },
    ];
    const scenes = page.locator(".lobby-member .stage-scene"),
      /** A scene is on now: what follows happens in the middle of it. */
      midScene = () =>
        expect(page.locator(".stage-scene").first()).toBeAttached(),
      yours = () =>
        page.evaluate(() => (window as any).__lobbyPreview.play("wave", 2500));
    // Two friends at once; a third joins while they play, and yours plays too.
    await party([ana, bo]);
    await expect(scenes.first()).toBeAttached({ timeout: 40_000 });
    await yours();
    await midScene();
    await party([ana, bo, cy]);
    await page.waitForTimeout(700);
    // One leaves in the middle of it.
    await midScene();
    await party([ana, cy]);
    await expect
      .poll(() => page.locator(".stage-scene").count(), { timeout: 40_000 })
      .toBe(0);
    await yours();
    await midScene();
    await party([cy]);
    await page.waitForTimeout(300);
    await midScene();
    await party([]);
    await expect
      .poll(() => page.locator(".stage-scene").count(), { timeout: 20_000 })
      .toBe(0);
    const seen = await page.evaluate(() => (window as any).__scenes);
    expect(seen.most, "scenes at once").toBeGreaterThan(1);
    expect(seen.apart, "px between a scene and its fighter").toBeLessThan(1);
    expect(seen.blank, "champions gone for a frame").toEqual([]);
    expect(seen.cut).toEqual([]);
    expect(errors).toEqual([]);
    await context.close();
  });

test("in a party, a friend's scene lies under every fighter in the row", async ({
  browser,
}) => {
  const { context, page, errors } = await open(browser, DEVICES[0], WORN);
  await page.evaluate(
    (me) =>
      (window as any).__sock.fire("party", {
        code: "PARTYE",
        leader: me,
        members: [
          { id: me, name: "tester", character: "voltkit" },
          {
            id: "33333333-3333-4333-8333-333333333333",
            name: "Pal",
            character: "tidefin",
            look: { entrance: "borealis-entrance" },
          },
          {
            id: "66666666-6666-4666-8666-666666666666",
            name: "Bo",
            character: "lumoth",
          },
        ],
      }),
    "11111111-1111-4111-8111-111111111111",
  );
  await expect(page.locator(".lobby-member .stage-scene")).toBeAttached({
    timeout: 40_000,
  });
  // What the player sees at each fighter's middle, the scene's own aside:
  // the page's stack there, topmost first, once taps go through to it.
  const stacks = await page.evaluate(() => {
    const style = document.createElement("style");
    style.textContent =
      ".lobby-party canvas { pointer-events: auto !important }";
    document.head.append(style);
    const scene = document
      .querySelector(".stage-scene")!
      .getBoundingClientRect();
    return [
      ...document.querySelectorAll(".lobby-party .is-ready > canvas"),
    ].map((fighter) => {
      const b = fighter.getBoundingClientRect(),
        x = b.left + b.width / 2,
        y = b.top + b.height / 2,
        stack = document.elementsFromPoint(x, y);
      return {
        fighter: stack.indexOf(fighter),
        scene: stack.findIndex((e) => e.matches(".stage-scene")),
        reached: x > scene.left && x < scene.right,
      };
    });
  });
  const covered = stacks.filter((s) => s.reached);
  expect(covered.length).toBeGreaterThan(1);
  for (const { fighter, scene } of covered) {
    expect(fighter).toBeGreaterThanOrEqual(0);
    expect(scene).toBeGreaterThan(fighter);
  }
  expect(errors).toEqual([]);
  await context.close();
});
