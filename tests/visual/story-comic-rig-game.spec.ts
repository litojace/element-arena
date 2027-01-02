import { expect, test, type Page } from "@playwright/test";
import type { ComicRigGame as RigGame } from "../../apps/client/src/story/comic/comic-rig-game";
import type { PoseOrder } from "../../apps/client/src/story/comic/comic-actors";
import type {
  Comic,
  ComicPanel,
} from "../../apps/client/src/story/comic/comic-types";
import type { ComicYou } from "../../apps/client/src/story/comic/comic-stage";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { openEmptyPage } from "./empty-page";

// The comic's rig game (comic-rig-game.ts) on its own, with no comic open.
const SRC = new URL("../../apps/client/src/story/comic/", import.meta.url)
  .pathname;

/** The player's champion: the one whose art reaches furthest. */
const YOU: ComicYou = { champion: "halcyra", skin: null };

/** What is drawn: a figure's parts lie in containers. */
interface Drawn {
  texture?: { key: string };
  list?: Drawn[];
  visible: boolean;
  alpha: number;
}
/** The rig game while it plays a panel, its clock in the test's hands. */
interface LiveGame {
  playing: {
    start: number;
    cast: {
      at: { x: number; y: number; scale: number };
      painted: { picture: Record<"left" | "right" | "top" | "bottom", number> };
    }[];
  };
  game: {
    canvas: HTMLCanvasElement;
    step(time: number, delta: number): void;
  };
  scene: { children: { list: Drawn[] } };
}

/** Most px a rig unit the figures are painted at here. */
const FULL = 3;

/** Load the comic's cast into a rig game, left at `window.rigGame`. */
async function bootRigs(page: Page, comic: Comic) {
  await openEmptyPage(page);
  await page.evaluate(
    async ({ src, comic, you, full }) => {
      const [{ ordersOf }, { ComicRigGame }] = await Promise.all([
        import(/* @vite-ignore */ `/@fs${src}comic-stage.ts`),
        import(/* @vite-ignore */ `/@fs${src}comic-rig-game.ts`),
      ]);
      (window as unknown as { rigGame: RigGame }).rigGame =
        await ComicRigGame.boot(ordersOf(comic, you), full);
    },
    { src: SRC, comic, you: YOU, full: FULL },
  );
}

// Every pose of a comic is painted once, side by side, a cell each
// (paintStills), and a figure's size in its panel comes from what its cell
// holds. Art that spills over its cell lands in the next one, and that
// figure is drawn small (chapter 7: the Twins' feet halved Coilemur). So no
// picture may reach its cell's edge: neither the one that spills nor the one
// it lands on. And each is painted from as many pixels as it fills where it
// stands biggest (painted-size.ts), or it is blurred there.
for (const comic of COMICS)
  test(`every figure of ${comic.id} fits its cell, sharp`, async ({ page }) => {
    await bootRigs(page, comic);
    const reaching = await page.evaluate(async (src) => {
      const { roomOf } = await import(
        /* @vite-ignore */ `/@fs${src}cast/index.ts`
      );
      const { rigGame } = window as unknown as { rigGame: RigGame };
      return [...(await rigGame.paintStills())]
        .filter(([key, { picture: box }]) => {
          // (A pose's key starts with who it is.)
          const room = roomOf({ who: key.split("|")[0] });
          return (
            box.left <= -room.left ||
            box.right >= room.right ||
            box.top <= -room.top ||
            box.bottom >= room.bottom
          );
        })
        .map(([key, { picture: box }]) => `${key} ${JSON.stringify(box)}`);
    }, SRC);
    expect(reaching).toEqual([]);
    const blurred = await page.evaluate(
      async ({ src, comic, you, full }) => {
        const [{ ordersOf }, { poseKey }, { paintedSizes }] = await Promise.all(
          ["comic-stage", "comic-actors", "painted-size"].map(
            (file) => import(/* @vite-ignore */ `/@fs${src}${file}.ts`),
          ),
        );
        const { rigGame } = window as unknown as { rigGame: RigGame };
        const orders: PoseOrder[] = ordersOf(comic, you);
        const sizes = paintedSizes(orders, full);
        const stills = await rigGame.paintStills();
        return orders.flatMap((o) => {
          const { figure } = stills.get(poseKey(o))!;
          const fills = (o.tall! * full * 100) / (figure.bottom - figure.top);
          const size = sizes.get(o.who);
          return size >= Math.min(full, fills) - 1e-6
            ? []
            : [`${poseKey(o)}: painted at ${size}, fills ${fills}`];
        });
      },
      { src: SRC, comic, you: YOU, full: FULL },
    );
    expect(blurred).toEqual([]);
  });

// The newcomer of the last page, seen close, was blown up from a villager's
// one fixed paint: soft, its outline too (owner, 1 Jan: "nét vẽ của rùa hơi
// mờ"). Here at a phone's own fineness: this file's FULL is under that paint.
test("a villager seen close is painted for it", async ({ page }) => {
  const evening = COMICS.find((c) => c.id === "c8.evening")!;
  await openEmptyPage(page);
  const { painted, size } = await page.evaluate(
    async ({ src, comic, you }) => {
      const [{ ordersOf }, { ComicRigGame }, { COMIC_SHARPNESS }, { Pace }] =
        await Promise.all(
          ["comic-stage", "comic-rig-game", "sharpness", "pace"].map(
            (file) => import(/* @vite-ignore */ `/@fs${src}${file}.ts`),
          ),
        );
      const orders: PoseOrder[] = ordersOf(comic, you).filter(
        (o: PoseOrder) => o.who === "newcomer",
      );
      const { art } = await ComicRigGame.boot(orders, COMIC_SHARPNESS.zoom);
      const loading = art.loaded(orders, Pace.hurried());
      while (!(await loading.next()).done);
      const rig = art.rig(orders[0], 0);
      return {
        painted: rig.parts.map((p: { painted: number }) => p.painted),
        size: art.sizes.get("newcomer"),
      };
    },
    { src: SRC, comic: evening, you: YOU },
  );
  expect(size).toBeGreaterThan(3.2);
  expect(Math.min(...painted)).toBeGreaterThan(size * 0.75);
});

// A figure whose art was never asked for is drawn in Phaser's placeholder,
// black with green lines, and nothing else says so (chapter 6: Pyranda's
// back, on the page before one she faces us in). So each comic is opened
// cold, and every panel played from its first moment to its last.
for (const { id } of COMICS)
  test(`every figure of ${id} is drawn in its own art, all through`, async ({
    page,
  }) => {
    // (Why a cast didn't paint is only said in the console: comic-stage.ts.)
    page.on("console", (m) => {
      if (m.type() === "error") console.error(`${id}: ${m.text()}`);
    });
    await openEmptyPage(page);
    const missing = await page.evaluate(
      async ({ src, id, you }) => {
        const [{ COMICS }, { ComicStage }, { motionEnds }] = await Promise.all([
          import(/* @vite-ignore */ `/@fs${src}comics.ts`),
          import(/* @vite-ignore */ `/@fs${src}comic-stage.ts`),
          import(/* @vite-ignore */ `/@fs${src}comic-timing.ts`),
        ]);
        const comic = COMICS.find((c: { id: string }) => c.id === id) as Comic;
        const stage = await ComicStage.open(comic, you);
        await stage.whole();
        const { rigs } = stage as unknown as { rigs?: LiveGame };
        if (!rigs) throw new Error(`${id}: its cast didn't paint`);
        const node = document.createElement("div");
        node.innerHTML = `<div class="sc-shot" style="position:fixed;inset:0;width:690px;height:245px"></div>`;
        document.body.append(node);
        const shows = (thing: Drawn) => thing.visible && thing.alpha > 0;
        const found = new Set<string>();
        for (const page of comic.pages)
          for (const [i, panel] of page.panels.entries()) {
            if (!stage.play(panel, node, false)) continue;
            for (let ms = 0; ms <= motionEnds(panel) + 100; ms += 100) {
              rigs.playing.start = performance.now() - ms;
              rigs.game.step(performance.now(), 16);
              // (A part a champion's art leaves empty has no picture, and its
              // image stays hidden: rig.ts, emptyArt.)
              const drawn = rigs.scene.children.list.filter(shows);
              for (const thing of drawn) {
                drawn.push(...(thing.list ?? []).filter(shows));
                if (/^__(MISSING|DEFAULT)$/.test(thing.texture?.key ?? ""))
                  found.add(`${page.id}, panel ${i + 1}`);
              }
            }
          }
        stage.close();
        return [...found];
      },
      { src: SRC, id, you: YOU },
    );
    expect(missing).toEqual([]);
  });

// Each part of a figure is drawn from a copy near the size it stands at
// (animation/shrunk-texture.ts), made as its panel first plays. A panel that
// plays again, after Back, starts from those copies: same figures, same place.
// Both plays run on one clock, frame by frame: a flame or a tail hangs on a
// spring and sways by when its panel began, so two plays begun a moment apart
// and jumped to their end differ by the sway alone. Both have the same luck,
// or one blinks, tilts its head or throws a spark where the other doesn't.
for (const { id } of COMICS)
  test(`the figures of ${id} stand where they stood when a panel plays again`, async ({
    page,
  }) => {
    await openEmptyPage(page);
    const moved = await page.evaluate(
      async ({ src, id, you }) => {
        const [{ COMICS }, { ComicStage }, { motionEnds }] = await Promise.all([
          import(/* @vite-ignore */ `/@fs${src}comics.ts`),
          import(/* @vite-ignore */ `/@fs${src}comic-stage.ts`),
          import(/* @vite-ignore */ `/@fs${src}comic-timing.ts`),
        ]);
        const comic = COMICS.find((c: { id: string }) => c.id === id) as Comic;
        const stage = await ComicStage.open(comic, you);
        await stage.whole();
        const { rigs } = stage as unknown as { rigs?: LiveGame };
        if (!rigs) throw new Error(`${id}: its cast didn't paint`);
        const node = document.createElement("div");
        node.innerHTML = `<div class="sc-shot" style="position:fixed;inset:0;width:690px;height:245px"></div>`;
        document.body.append(node);
        const BEGINS = 60_000,
          FRAME = 40;
        let clock = BEGINS;
        performance.now = () => clock;
        Math.random = () => 0.5;
        /** Whether the panel has a live cast, now at its first moment. */
        const plays = (panel: ComicPanel) => {
          clock = BEGINS;
          return stage.play(panel, node, false);
        };
        /** The panel's columns and rows with something drawn, at its end. */
        const drawn = (ms: number) => {
          while (clock < BEGINS + ms) {
            clock += FRAME;
            rigs.game.step(clock, FRAME);
          }
          const { width, height } = rigs.game.canvas;
          const d = rigs.game.canvas
            .getContext("2d")!
            .getImageData(0, 0, width, height).data;
          const seen = new Uint8Array(width * height);
          for (let i = 0; i < seen.length; i++)
            seen[i] = d[i * 4 + 3] > 200 ? 1 : 0;
          return seen;
        };
        const found: string[] = [];
        for (const page of comic.pages)
          for (const [i, panel] of page.panels.entries()) {
            const ms = motionEnds(panel) + 1000;
            if (!plays(panel)) continue;
            const first = drawn(ms);
            plays(panel);
            const again = drawn(ms);
            let all = 0,
              off = 0;
            for (let k = 0; k < first.length; k++) {
              if (first[k]) all++;
              if (first[k] !== again[k]) off++;
            }
            if (off > all * 0.01)
              found.push(
                `${page.id}, panel ${i + 1}: ${((off / all) * 100).toFixed(1)}%`,
              );
          }
        stage.close();
        return found;
      },
      { src: SRC, id, you: YOU },
    );
    expect(moved).toEqual([]);
  });
// What a figure is made of stays on it, from every side. The light of a lit
// costume is a picture of its own over its part, and it lay far off the
// figure once the comic drew the part from a smaller copy: a spear's outline
// moved over the empty field (chapter 1's opening, owner, 31 Dec).
const LIT: ComicYou[] = [
  { champion: "voltkit", skin: null },
  ...([1, 2, 3] as const).map((stage) => ({
    champion: "voltkit" as const,
    skin: { skin: "voltkit-stormcrown", stage },
  })),
];
for (const you of LIT)
  test(`nothing of ${you.skin ? `${you.skin.skin}, stage ${you.skin.stage}` : you.champion} is drawn away from it`, async ({
    page,
  }) => {
    await openEmptyPage(page);
    const strays = await page.evaluate(
      async ({ src, you }) => {
        const [{ CHAPTER_1_OPENING }, { ComicStage }] = await Promise.all([
          import(/* @vite-ignore */ `/@fs${src}chapters/chapter-1-opening.ts`),
          import(/* @vite-ignore */ `/@fs${src}comic-stage.ts`),
        ]);
        // The sides that borrow another's pictures mirrored come first
        // (mirrored-art.ts): once the other has played, all are small copies.
        const pages = (["right", "up", "left", "down"] as const).map(
          (facing) => ({
            id: facing,
            panels: [
              {
                ...CHAPTER_1_OPENING.pages[0].panels[0],
                actors: [
                  {
                    who: "you",
                    pose: "idle",
                    facing,
                    spot: { x: 50, bottom: 10, height: 40 },
                  },
                ],
              },
            ],
          }),
        );
        const stage = await ComicStage.open(
          { ...CHAPTER_1_OPENING, pages },
          you,
        );
        await stage.whole();
        const { rigs } = stage as unknown as { rigs?: LiveGame };
        if (!rigs) throw new Error(`${you.champion}: its cast didn't paint`);
        // (Wide enough to show a piece that lies many of its widths off.)
        const WIDE = 2000;
        const node = document.createElement("div");
        node.innerHTML = `<div class="sc-shot" style="position:fixed;inset:0;width:${WIDE}px;height:245px"></div>`;
        document.body.append(node);
        const BEGINS = 60_000,
          FRAME = 40;
        let clock = BEGINS;
        performance.now = () => clock;
        const found: string[] = [];
        for (const { id, panels } of pages) {
          clock = BEGINS;
          if (!stage.play(panels[0], node, { still: false, from: 0 }))
            throw new Error(`${id}: nobody plays`);
          const { canvas } = rigs.game;
          const density = canvas.width / WIDE;
          for (let ms = FRAME; ms <= 2400; ms += FRAME) {
            clock = BEGINS + ms;
            rigs.game.step(clock, FRAME);
            const { at, painted } = rigs.playing.cast[0];
            const box = painted.picture,
              room = (box.bottom - box.top) * 0.4,
              px = at.scale * density;
            const { width, height } = canvas;
            const d = canvas
              .getContext("2d")!
              .getImageData(0, 0, width, height).data;
            let left = width,
              right = 0;
            for (let i = 3; i < d.length; i += 4)
              if (d[i] > 4) {
                const x = ((i - 3) / 4) % width;
                left = Math.min(left, x);
                right = Math.max(right, x);
              }
            if (
              left < at.x * density + (box.left - room) * px ||
              right > at.x * density + (box.right + room) * px
            )
              found.push(`${id}, ${ms} ms: ${left} to ${right} px`);
          }
        }
        stage.close();
        return found;
      },
      { src: SRC, you },
    );
    expect(strays).toEqual([]);
  });

// You poke Terradon's stone with what you have in your paw: short, tall,
// armed or not, you stand clear of the stone, then the poke lands on it
// (ComicPanel.touch, `strikes`; chapter 1's opening).
for (const champion of ["tidefin", "halcyra", "lumoth", "voltkit"] as const)
  test(`${champion}'s poke lands on the sleeping stone`, async ({ page }) => {
    await openEmptyPage(page);
    const seen = await page.evaluate(
      async ({ src, champion }) => {
        const [{ CHAPTER_1_OPENING }, { ComicStage }] = await Promise.all([
          import(/* @vite-ignore */ `/@fs${src}chapters/chapter-1-opening.ts`),
          import(/* @vite-ignore */ `/@fs${src}comic-stage.ts`),
        ]);
        const opening = CHAPTER_1_OPENING as Comic;
        const pages = opening.pages.filter(({ id }) => id === "wake");
        const stage = await ComicStage.open(
          { ...opening, pages },
          { champion, skin: null },
        );
        await stage.whole();
        const { rigs } = stage as unknown as { rigs?: LiveGame };
        if (!rigs) throw new Error(`${champion}: its cast didn't paint`);
        const node = document.createElement("div");
        node.innerHTML = `<div class="sc-shot" style="position:fixed;inset:0;width:690px;height:245px"></div>`;
        document.body.append(node);
        const BEGINS = 60_000,
          FRAME = 20;
        let clock = BEGINS;
        performance.now = () => clock;
        Math.random = () => 0.5;
        const [panel] = stage.comic.pages[0].panels;
        /** The air between you and the stone at `ms`, in canvas heights: the
         *  narrowest on any row above your feet. */
        const airAt = (ms: number) => {
          while (clock < BEGINS + ms) {
            clock += FRAME;
            rigs.game.step(clock, FRAME);
          }
          const { canvas } = rigs.game;
          const { width, height } = canvas;
          const d = canvas.getContext("2d")!.getImageData(0, 0, width, height);
          const solid = (x: number, y: number) =>
            d.data[(y * width + x) * 4 + 3] > 200;
          const [stone, you] = rigs.playing.cast.map(
            ({ at }) => (at.x * width) / 690,
          );
          let gap = Infinity;
          for (let y = 0; y < height * 0.8; y++) {
            let empty = 0;
            for (let x = Math.round(you); x < stone; x++)
              if (!solid(x, y)) empty++;
            gap = Math.min(gap, empty);
          }
          return gap / height;
        };
        stage.play(panel, node, { still: false, from: 0 });
        const { at, pose } = panel.touch!.strikes!;
        const you = panel.actors.find((a: { who: string }) => a.who === "you")!;
        const beat = you.beats!.find((b: { pose: string }) => b.pose === pose)!;
        const standing = airAt(beat.at - 60);
        const poking = airAt(beat.at + at * 1000);
        stage.close();
        return { standing, poking };
      },
      { src: SRC, champion },
    );
    expect(seen.standing).toBeGreaterThan(0.06);
    expect(seen.poking).toBeLessThan(0.02);
  });

// Waking the game draws a frame at once, and the browser stamps the frame
// after it with a moment earlier: a panel's clock ran back as it opened, and
// Halcyra's head, looking about from before its cheer began, stayed in the
// panel's corner to the end (chapter 5's photo spot, 22 Dec).
test("a frame stamped before the last one leaves every figure whole", async ({
  page,
}) => {
  /** What is drawn: a figure's parts lie in containers. */
  interface Drawn {
    x: number;
    y: number;
    rotation: number;
    texture?: { key: string };
    list?: Drawn[];
  }
  /** The live game inside the stage, which hands it to nobody. */
  interface Live {
    playing: { start: number };
    game: { step(now: number, delta: number): void };
    scene: { children: { list: Drawn[] } };
  }
  await openEmptyPage(page);
  const lost = await page.evaluate(
    async ({ src, you }) => {
      const [{ CHAPTER_1_OPENING }, { ComicStage }] = await Promise.all([
        import(/* @vite-ignore */ `/@fs${src}chapters/chapter-1-opening.ts`),
        import(/* @vite-ignore */ `/@fs${src}comic-stage.ts`),
      ]);
      const cheer = {
        ...CHAPTER_1_OPENING.pages[0].panels[0],
        actors: [
          {
            who: "halcyra",
            pose: "victory",
            spot: { x: 50, bottom: 10, height: 40 },
          },
        ],
      };
      const stage = await ComicStage.open(
        { ...CHAPTER_1_OPENING, pages: [{ id: "cheer", panels: [cheer] }] },
        you,
      );
      const { rigs } = stage as unknown as { rigs?: Live };
      if (!rigs) throw new Error("the cheer: its cast didn't paint");
      const node = document.createElement("div");
      node.innerHTML = `<div class="sc-shot" style="position:fixed;inset:0;width:690px;height:245px"></div>`;
      document.body.append(node);
      stage.play(cheer, node, false);
      const { start } = rigs.playing;
      for (const ms of [10, -60, 20, 40]) rigs.game.step(start + ms, 16);
      const drawn = [...rigs.scene.children.list];
      const found: string[] = [];
      for (const thing of drawn) {
        drawn.push(...(thing.list ?? []));
        if (![thing.x, thing.y, thing.rotation].every(Number.isFinite))
          found.push(thing.texture?.key ?? "a drawing");
      }
      stage.close();
      return found;
    },
    { src: SRC, you: YOU },
  );
  expect(lost).toEqual([]);
});

// Mystowl tilts its head now and then, and a rig plans the first time as it
// is made. A still is drawn at second 5 of its clock: once a cast loaded in
// under a second, some of its stills were caught mid-tilt (23 Dec).
test("no still is caught in a head tilt", async ({ page }) => {
  await openEmptyPage(page);
  const [soon, late] = await page.evaluate(async () => {
    const path = "/comic-figures.ts";
    const { comicFigures } = (await import(
      /* @vite-ignore */ path
    )) as typeof import("./harness/comic-figures");
    const { random } = Math;
    const seen = [];
    try {
      // (The first loads the game's code: only then is a cast quick.)
      for (const luck of [0.999, 0, 0.999]) {
        Math.random = () => luck;
        seen.push(
          await comicFigures([{ who: "mystowl", skin: null, pose: "idle" }]),
        );
      }
    } finally {
      Math.random = random;
    }
    return seen.slice(1);
  });
  expect(soon).toEqual(late);
});

// The cap on a fast screen's frames (frame-cap.ts) goes by the page's clock,
// and a sheet of stills is drawn at its poses' own time, some 5.5 s in. On a
// 120 Hz screen the cap took a sheet for one frame too many: nothing was
// painted, and the comic opened with nobody in it (24 Dec).
test("a 120 Hz screen paints the cast, then plays it", async ({ page }) => {
  await bootRigs(page, COMICS[0]);
  const seen = await page.evaluate(async () => {
    const { rigGame } = window as unknown as { rigGame: RigGame };
    const { game } = rigGame as unknown as {
      game: { step(now: number, delta: number): void };
    };
    const refresh = 1000 / 120;
    // The loop has drawn its frames, the page open a minute: the poses' time
    // is long past.
    for (let i = 0; i < 10; i++) game.step(60_000 + i * refresh, refresh);
    const painted = (await rigGame.paintStills()).size;
    // On a page just opened, the poses' time is still to come.
    const host = document.createElement("div");
    host.style.cssText = "width:400px;height:200px";
    document.body.append(host);
    const { performance } = window;
    const real = performance.now;
    performance.now = () => 1000;
    let shown = false;
    try {
      rigGame.play(host, [], 1, () => (shown = true));
      game.step(1000 + 3 * refresh, refresh);
    } finally {
      performance.now = real;
    }
    rigGame.destroy();
    return { painted: painted > 0, shown };
  });
  expect(seen).toEqual({ painted: true, shown: true });
});

// One pose that didn't come out used to cost a comic its whole cast, with a
// line in the log that didn't say on which page (24 Dec). Each page is
// painted by itself, so the others have theirs either way.
test("a cast that comes out empty is painted once more", async ({ page }) => {
  const said: string[] = [];
  page.on("console", (m) => {
    if (m.text().startsWith("comic ")) said.push(`${m.type()} ${m.text()}`);
  });
  await openEmptyPage(page);
  /** Open the comic, its first `empty` paintings coming out blank. */
  const open = (empty: number) =>
    page.evaluate(
      async ({ src, comic, you, empty }) => {
        const [{ ComicStage }, { ComicRigGame }] = await Promise.all([
          import(/* @vite-ignore */ `/@fs${src}comic-stage.ts`),
          import(/* @vite-ignore */ `/@fs${src}comic-rig-game.ts`),
        ]);
        const { paintStills } = ComicRigGame.prototype;
        const read = CanvasRenderingContext2D.prototype.getImageData;
        let paintings = 0,
          leftOver = 0;
        ComicRigGame.prototype.paintStills = async function (...how) {
          leftOver += this.scene.children.list.length;
          if (++paintings <= empty)
            CanvasRenderingContext2D.prototype.getImageData = (_x, _y, w, h) =>
              new ImageData(w, h);
          try {
            return await paintStills.call(this, ...how);
          } finally {
            CanvasRenderingContext2D.prototype.getImageData = read;
          }
        };
        try {
          const stage = await ComicStage.open(comic, you);
          // The first page's as it is made: a later page may paint the same
          // pose again.
          await stage.until(0);
          const cast = comic.pages[0].panels
            .flatMap(({ actors }) => actors)
            .every((a) => stage.still(a)?.canvas.width);
          await stage.whole();
          stage.close();
          return { paintings, leftOver, cast };
        } finally {
          ComicRigGame.prototype.paintStills = paintStills;
        }
      },
      { src: SRC, comic: COMICS[0], you: YOU, empty },
    );
  const first = COMICS[0].pages[0].id;
  // The log names the pose that came out empty: the page's first figure.
  const [{ who }] = COMICS[0].pages[0].panels[0].actors;
  const paintings = COMICS[0].pages.length + 1;
  const again = new RegExp(
    `^warning comic ${COMICS[0].id}: page ${first} didn't paint.*${who === "you" ? YOU.champion : who}`,
  );
  expect(await open(1)).toEqual({ paintings, leftOver: 0, cast: true });
  expect(said).toEqual([expect.stringMatching(again)]);
  // Twice empty: the words stay to be read, and the log has an error.
  said.length = 0;
  expect(await open(2)).toEqual({ paintings, leftOver: 0, cast: false });
  expect(said).toEqual([
    expect.stringMatching(again),
    expect.stringMatching(/^error comic .*the cast didn't paint/),
  ]);
});
