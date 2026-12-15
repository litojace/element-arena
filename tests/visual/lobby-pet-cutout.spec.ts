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
 * only where the frame has something behind the fighter. It must erase what
 * the five draws erased.
 *
 * So one frame of the stage is drawn twice, with and without the cut-out,
 * and the frame without it is erased here by five copies of the pet's
 * canvas, the way the cut-out used to: the two must match, but for the
 * smoothing of the shape's edge (one scaled draw of a grown shape against
 * five scaled draws). Only the layers behind the fighter are drawn, so what
 * is erased shows.
 *
 * CUTOUT_SHOTS=<folder> saves each frame as a strip: the stage's own
 * cut-out, the five draws, and their difference.
 */
const SHOTS = process.env.CUTOUT_SHOTS;
/** The preview's layers behind the rig end below this depth (rig at 2). */
const BEHIND = 2 + RIG_TIER.under / 2;
/** The old cut-out's reach past the pet's edge (game canvas px). */
const GROW = 6;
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
  /** Pixels whose largest channel differs by over 96, by 24 to 96, and the
   *  largest difference. */
  far: number;
  near: number;
  most: number;
  /** The strip, as a PNG (only when asked for). */
  png?: string;
}

/**
 * Through the moves, one frame each `every` ms: the stage's layers behind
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
    async ({ moves, nudge, behind, GROW, shots }) => {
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
        // The frame without its cut-out, erased by five copies of the pet.
        const ref = document.createElement("canvas");
        ref.width = W;
        ref.height = H;
        const r = ref.getContext("2d", { willReadFrequently: true })!;
        r.putImageData(bare, 0, 0);
        const c = stage.getBoundingClientRect(),
          p = pet.getBoundingClientRect(),
          k = W / c.width;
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
            (p.left - c.left) * k + dx * GROW,
            (p.top - c.top) * k + dy * GROW,
            p.width * k,
            p.height * k,
          );
        const five = r.getImageData(0, 0, W, H);
        let far = 0,
          near = 0,
          most = 0,
          erased = 0;
        const diff = shots ? new ImageData(W, H) : undefined;
        const a = own.data,
          b = five.data,
          z = bare.data;
        for (let i = 0; i < a.length; i += 4) {
          // Colours as they show: weighed by their alpha.
          let d = Math.abs(a[i + 3] - b[i + 3]);
          for (let j = 0; j < 3; j++)
            d = Math.max(
              d,
              Math.abs(a[i + j] * a[i + 3] - b[i + j] * b[i + 3]) / 255,
            );
          if (z[i + 3] !== b[i + 3]) erased++;
          most = Math.max(most, d);
          if (d > 96) far++;
          else if (d > 24) near++;
          if (diff) {
            const v = Math.min(255, d * 4);
            diff.data.set([v, v, v, 255], i);
          }
        }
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
          put(five, W);
          put(diff, W * 2);
          png = out.toDataURL("image/png").split(",")[1];
        }
        return { move, laid: cuts.length > 0, erased, far, near, most, png };
      };
      const frames: ReturnType<typeof sample>[] = [];
      const next = () =>
        new Promise((done) => requestAnimationFrame(() => done(0)));
      await next();
      for (const [move, ms] of moves) {
        if (move !== "idle") preview.play(move, ms);
        const t0 = performance.now();
        let taken = 0;
        while (performance.now() - t0 < ms) {
          await next();
          // Three frames a move, spread over it.
          if (performance.now() - t0 >= (taken * ms) / 3) {
            frames.push(sample(move));
            taken++;
          }
        }
      }
      return frames;
    },
    { moves, nudge, behind: BEHIND, GROW, shots },
  ) as Promise<Frame[]>;

/** The frames' worst numbers, for the run's log. */
function report(name: string, frames: Frame[]) {
  const worst = (k: "erased" | "far" | "near" | "most") =>
    Math.max(...frames.map((f) => f[k]));
  const share = Math.max(
    ...frames.map((f) => (f.erased ? (100 * f.near) / f.erased : 0)),
  );
  console.log(
    `${name}: ${frames.length} frames, ${frames.filter((f) => f.laid).length} with the cut-out laid; ` +
      `erased up to ${worst("erased")}, far ${worst("far")}, near ${worst("near")} ` +
      `(${share.toFixed(1)}% of a frame's erased at most), most ${Math.round(worst("most"))}`,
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
 * What a frame may differ by from the five draws, a pixel counted by its
 * largest channel difference as it shows (colour weighed by alpha): none
 * far off (over 96 of 255), and only the shape's edge a little (24 to 96).
 * Measured on 15 Dec over three runs: none far off, the largest difference
 * 75; a little off at most 128 pixels of a frame, where the cut-out erased
 * up to 27,700. A cut-out one or two pixels out of place (the pet's place
 * read while the Lobby's fighter still floated) was far off in 5 to 228
 * pixels of a frame, up to 255.
 */
const EDGE_PIXELS = 200,
  EDGE_SHARE = 0.05;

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
        expect(frames.length).toBeGreaterThanOrEqual(MOVES.length * 2);
        for (const f of frames) {
          const at = `${f.move}: ${JSON.stringify({ ...f, png: undefined })}`;
          expect(f.laid, `the cut-out is laid (${at})`).toBe(true);
          expect(f.far, `far off (${at})`).toBe(0);
          expect(f.near, `a little off (${at})`).toBeLessThanOrEqual(
            Math.max(EDGE_PIXELS, f.erased * EDGE_SHARE),
          );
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
      expect(frames.length).toBeGreaterThanOrEqual(2);
      for (const f of frames) {
        const at = JSON.stringify({ ...f, png: undefined });
        expect(f.laid, `nothing is laid (${at})`).toBe(false);
        expect(f.erased, `nothing to erase (${at})`).toBe(0);
        expect(f.most, `the same frame (${at})`).toBe(0);
      }
    });
  });
