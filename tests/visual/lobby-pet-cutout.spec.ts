import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { openLobby } from "./helpers";
import { RIG_TIER } from "../../apps/client/src/animation/rig-depth";

/**
 * The Lobby's pet is cut out of what its fighter's stage draws behind the
 * fighter (pets/lobby-pet-cutout.ts). The cut-out was five ERASE draws of
 * the pet's whole canvas a frame, a quarter of a Lobby frame (owner, 15 Dec:
 * Mythic skins lagged), and is now one draw of the pet's grown shape, laid
 * only in a frame that has something behind the fighter. It must erase what
 * the five draws erased.
 *
 * So one frame of the stage is drawn twice, with and without the cut-out,
 * and the frame without it is erased here by five copies of the pet's
 * canvas, the way the cut-out used to. Only the layers behind the fighter
 * are drawn, so what is erased shows. Twice:
 *  - With the copies as far apart as the cut-out's own (its reach to the
 *    nearest whole pixel of the pet's canvas): the two must match, but for
 *    the smoothing of the shape's edge (one scaled draw of a grown shape
 *    against five scaled draws).
 *  - With the copies exactly GROW apart, as the cut-out was: the reach
 *    moved by under a pixel of the pet's canvas, so a thin line of the
 *    shape's edge may differ, and no more.
 *
 * CUTOUT_SHOTS=<folder> saves each frame as a strip: the stage's own
 * cut-out, the five draws as they were, and their difference.
 */
const SHOTS = process.env.CUTOUT_SHOTS;
/** The preview's layers behind the rig end below this depth (rig at 2). */
const BEHIND = 2 + RIG_TIER.under / 2;
/** The cut-out's reach past the pet's edge (game canvas px). */
const GROW = 6;
/** Frames compared in each move. */
const FRAMES = 3;
const PET = "sproutling";

/** The account's fighter wears `skin` at Stage III (null: its own look). */
async function wear(page: Page, champ: string, skin: string | null) {
  await page.addInitScript(
    ({ champ, skin, pet }) => {
      const w = window as any;
      w.__savedFighter = champ;
      const wrap =
        (f: typeof fetch): typeof fetch =>
        async (input, init) => {
          const res = await f(input, init);
          const url = new URL(
            typeof input === "string"
              ? input
              : input instanceof URL
                ? input.href
                : input.url,
            location.href,
          );
          if (url.pathname !== "/api/economy" && url.pathname !== "/api/pets")
            return res;
          const j = await res.clone().json();
          if (url.pathname === "/api/economy") {
            j.looks = { ...(j.looks ?? {}) };
            delete j.looks[champ];
            if (skin) {
              j.owned = [...(j.owned ?? []), skin];
              j.looks[champ] = { skin, stage: 3 };
              j.awakening = {
                ...(j.awakening ?? {}),
                [skin]: { wins: 999, peril3: true, stage: 3 },
              };
            }
          } else {
            j.pets[pet] = { adopted: true, trialUsed: true, powerUntil: null };
            j.active = pet;
          }
          return Response.json(j);
        };
      let cur: typeof fetch = window.fetch;
      Object.defineProperty(window, "fetch", {
        configurable: true,
        get: () => cur,
        set: (f) => (cur = wrap(f)),
      });
    },
    { champ, skin, pet: PET },
  );
}

interface Frame {
  move: string;
  /** Whether the stage laid its cut-out this frame. */
  laid: boolean;
  /** Pixels behind the fighter that the five draws erase at all. */
  erased: number;
  /** Against five copies at the cut-out's own reach: pixels whose largest
   *  channel differs by over 96, by 24 to 96, and the largest difference. */
  far: number;
  near: number;
  most: number;
  /** The same against five copies exactly GROW apart, as the cut-out was. */
  was: { far: number; near: number; most: number };
  /** The strip, as a PNG (only when asked for). */
  png?: string;
}

/**
 * Through the moves, FRAMES frames of each: the stage's layers behind
 * the fighter with its own cut-out, against the same frame erased by five
 * copies of the pet's canvas. `nudge` moves the pet's canvas first (CSS px),
 * into the halo.
 */
const compare = (
  page: Page,
  moves: [string, number][],
  nudge: [number, number],
  shots: boolean,
) =>
  page.evaluate(
    async ({ moves, nudge, behind, GROW, shots, per }) => {
      const host = [
        ...document.querySelectorAll<HTMLElement>("#lobby-fighter *"),
      ].find((e) => (e as any).__rig) as any;
      const scene = host.__rig.root.scene;
      const game = scene.game,
        renderer = game.renderer;
      const preview = (window as any).__lobbyPreview;
      const pet = document.querySelector<HTMLCanvasElement>(
        "#lobby-fighter > .lobby-pet",
      )!;
      const stage = game.canvas as HTMLCanvasElement;
      if (nudge[0] || nudge[1]) {
        pet.style.translate = `${nudge[0]}px ${nudge[1]}px`;
        // The stage reads the pet's place again when it is given its canvas.
        preview.cutOut(null);
        preview.cutOut(pet);
      }
      const W = stage.width,
        H = stage.height;
      const ctx = stage.getContext("2d")!;
      const cutOuts = () =>
        scene.children.list.filter((o: any) =>
          String(o.texture?.key ?? "").startsWith("preview-cutout"),
        );
      /** Draws the scene as it stands, now: no time passes. */
      const draw = () => {
        renderer.preRender();
        game.scene.render(renderer);
        renderer.postRender();
        return ctx.getImageData(0, 0, W, H);
      };
      const sample = (move: string) => {
        // This frame again from the pet's canvas as it is now (the pet
        // paints on its own clock), with no time passed.
        scene.update(0, 0);
        const front = scene.children.list.filter(
          (o: any) =>
            o.visible &&
            o.depth > behind &&
            !String(o.texture?.key ?? "").startsWith("preview-cutout"),
        );
        for (const o of front) o.setVisible(false);
        const cuts = cutOuts().filter((o: any) => o.visible);
        const own = draw();
        for (const o of cuts) o.setVisible(false);
        const bare = draw();
        for (const o of cuts) o.setVisible(true);
        for (const o of front) o.setVisible(true);
        const c = stage.getBoundingClientRect(),
          p = pet.getBoundingClientRect(),
          k = W / c.width;
        /** The frame without its cut-out, erased by five copies of the
         *  pet's canvas `reach` game px apart. */
        const five = (reach: number) => {
          const ref = document.createElement("canvas");
          ref.width = W;
          ref.height = H;
          const r = ref.getContext("2d", { willReadFrequently: true })!;
          r.putImageData(bare, 0, 0);
          r.imageSmoothingEnabled = ctx.imageSmoothingEnabled;
          r.globalCompositeOperation = "destination-out";
          for (const [dx, dy] of [
            [0, 0],
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ])
            r.drawImage(
              pet,
              (p.left - c.left) * k + dx * reach,
              (p.top - c.top) * k + dy * reach,
              p.width * k,
              p.height * k,
            );
          return r.getImageData(0, 0, W, H);
        };
        /** How far two frames are apart, a pixel by its largest channel as
         *  it shows (colour weighed by alpha). */
        const apart = (b: Uint8ClampedArray, diff?: ImageData) => {
          const a = own.data;
          let far = 0,
            near = 0,
            most = 0;
          for (let i = 0; i < a.length; i += 4) {
            let d = Math.abs(a[i + 3] - b[i + 3]);
            for (let j = 0; j < 3; j++)
              d = Math.max(
                d,
                Math.abs(a[i + j] * a[i + 3] - b[i + j] * b[i + 3]) / 255,
              );
            most = Math.max(most, d);
            if (d > 96) far++;
            else if (d > 24) near++;
            if (diff) {
              const v = Math.min(255, d * 4);
              diff.data.set([v, v, v, 255], i);
            }
          }
          return { far, near, most };
        };
        // The cut-out's own reach: GROW to the nearest whole pixel of the
        // pet's canvas (pets/lobby-pet-cutout.ts), in game px.
        const petPx = pet.width / (p.width * k);
        const reach = Math.max(1, Math.round(GROW * petPx)) / petPx;
        const same = five(reach).data,
          before = five(GROW);
        let erased = 0;
        for (let i = 3; i < same.length; i += 4)
          if (bare.data[i] !== same[i]) erased++;
        const diff = shots ? new ImageData(W, H) : undefined;
        const { far, near, most } = apart(same);
        const was = apart(before.data, diff);
        let png: string | undefined;
        if (diff) {
          const out = document.createElement("canvas");
          out.width = W * 3;
          out.height = H;
          const o = out.getContext("2d")!;
          o.fillStyle = "#232a3a";
          o.fillRect(0, 0, W * 2, H);
          const put = (data: ImageData, x: number) => {
            const t = document.createElement("canvas");
            t.width = W;
            t.height = H;
            t.getContext("2d")!.putImageData(data, 0, 0);
            o.drawImage(t, x, 0);
          };
          put(own, 0);
          put(before, W);
          put(diff, W * 2);
          png = out.toDataURL("image/png").split(",")[1];
        }
        return {
          move,
          laid: cuts.length > 0,
          erased,
          far,
          near,
          most,
          was,
          png,
        };
      };
      const frames: ReturnType<typeof sample>[] = [];
      const next = () =>
        new Promise((done) => requestAnimationFrame(() => done(0)));
      await next();
      for (const [move, ms] of moves) {
        if (move !== "idle") preview.play(move, ms);
        const t0 = performance.now();
        // FRAMES frames a move, whatever the machine's speed: each no
        // sooner than its share of the move, so a quick machine spreads
        // them over it, and a slow one (a frame here draws the stage twice
        // and reads it back) still takes them all.
        for (let taken = 0; taken < per; taken++) {
          do await next();
          while (performance.now() - t0 < (taken * ms) / per);
          frames.push(sample(move));
        }
      }
      return frames;
    },
    { moves, nudge, behind: BEHIND, GROW, shots, per: FRAMES },
  ) as Promise<Frame[]>;

/** The frames' worst numbers, for the run's log. */
function report(name: string, frames: Frame[]) {
  const worst = (of: (f: Frame) => number) => Math.max(...frames.map(of));
  console.log(
    `${name}: ${frames.length} frames, ${frames.filter((f) => f.laid).length} with the cut-out laid, ` +
      `erased up to ${worst((f) => f.erased)}. ` +
      `Against five copies at its own reach: far ${worst((f) => f.far)}, near ${worst((f) => f.near)}, most ${Math.round(worst((f) => f.most))}. ` +
      `Against five copies as they were: far ${worst((f) => f.was.far)}, near ${worst((f) => f.was.near)}, most ${Math.round(worst((f) => f.was.most))}`,
  );
}

function save(name: string, frames: Frame[]) {
  report(name, frames);
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  frames.forEach((f, i) => {
    if (f.png)
      writeFileSync(
        join(SHOTS, `${name}-${i}-${f.move}.png`),
        Buffer.from(f.png, "base64"),
      );
  });
}

async function open(page: Page, champ: string, skin: string | null) {
  await wear(page, champ, skin);
  await openLobby(page);
  await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, {
    timeout: 30_000,
  });
  await expect(page.locator(".lobby-pet")).toHaveClass(/is-rigged/, {
    timeout: 20_000,
  });
  await page.waitForTimeout(800);
}

const SIZES = [
  { name: "844x390", width: 844, height: 390, scale: 1, phone: true },
  { name: "844x390-3x", width: 844, height: 390, scale: 3, phone: true },
  { name: "1280x720", width: 1280, height: 720, scale: 1, phone: false },
];
const MOVES: [string, number][] = [
  ["idle", 600],
  ["victory", 900],
  ["skill3", 700],
];
/**
 * What a frame may differ by from five copies at the cut-out's own reach, a
 * pixel counted by its largest channel difference as it shows: none far off
 * (over 96 of 255), and only the shape's edge a little (24 to 96). Measured
 * on 15 Dec over two runs: none far off, the largest difference 51, a
 * little off at most 32 pixels of a frame. A cut-out one or two pixels out
 * of place (the pet's place read while the Lobby's fighter still floated)
 * was far off in 5 to 228 pixels of a frame, up to 255.
 */
const EDGE_PIXELS = 120,
  EDGE_SHARE = 0.02;
/**
 * And from five copies exactly GROW apart, as the cut-out was: its reach
 * moved by under a pixel of the pet's canvas (0.4 of a game pixel at
 * 844x390, none at 1280x720), so a line of the shape's edge differs.
 * Measured over the same runs, and with the page slowed six times: far off
 * at most 25 pixels of a frame at 3x (the largest difference 122) and none
 * at 1x; a little off at most 803, where the cut-out erased up to 27,200.
 */
const WAS = { far: 60, farShare: 0.004, near: 1500, nearShare: 0.1 };

for (const size of SIZES)
  test.describe(`at ${size.name}`, () => {
    test.use({
      viewport: { width: size.width, height: size.height },
      deviceScaleFactor: size.scale,
      isMobile: size.phone,
      hasTouch: size.phone,
    });

    for (const [name, nudge] of [
      ["where it stands", [0, 0]],
      ["moved into the halo", [34, -46]],
    ] as [string, [number, number]][])
      test(`a Goldmend III's halo, rings and light are cut out round the pet as five copies of it would (${name})`, async ({
        page,
      }) => {
        test.setTimeout(120_000);
        await open(page, "voltkit", "voltkit-goldmend");
        const frames = await compare(page, MOVES, nudge, !!SHOTS);
        save(`goldmend-${size.name}-${nudge[0] ? "nudged" : "home"}`, frames);
        expect(frames.length).toBe(MOVES.length * FRAMES);
        for (const f of frames) {
          const at = `${f.move}: ${JSON.stringify({ ...f, png: undefined })}`;
          expect(f.laid, `the cut-out is laid (${at})`).toBe(true);
          expect(f.far, `far off (${at})`).toBe(0);
          expect(f.near, `a little off (${at})`).toBeLessThanOrEqual(
            Math.max(EDGE_PIXELS, f.erased * EDGE_SHARE),
          );
          expect(f.was.far, `far off what it was (${at})`).toBeLessThanOrEqual(
            Math.max(WAS.far, f.erased * WAS.farShare),
          );
          expect(
            f.was.near,
            `a little off what it was (${at})`,
          ).toBeLessThanOrEqual(Math.max(WAS.near, f.erased * WAS.nearShare));
        }
        if (nudge[0])
          expect(
            Math.max(...frames.map((f) => f.erased)),
            "the pet stands in the halo: the cut-out has something to erase",
          ).toBeGreaterThan(500);
      });

    test("a fighter in its own look has nothing behind it: no cut-out is laid, and five copies of the pet would erase nothing", async ({
      page,
    }) => {
      test.setTimeout(120_000);
      await open(page, "voltkit", null);
      const frames = await compare(page, [["idle", 900]], [0, 0], !!SHOTS);
      save(`plain-${size.name}`, frames);
      expect(frames.length).toBe(FRAMES);
      for (const f of frames) {
        const at = JSON.stringify({ ...f, png: undefined });
        expect(f.laid, `nothing is laid (${at})`).toBe(false);
        expect(f.erased, `nothing to erase (${at})`).toBe(0);
        expect(f.most, `the same frame (${at})`).toBe(0);
      }
    });
  });
