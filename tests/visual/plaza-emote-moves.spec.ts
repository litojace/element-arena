import { expect, test, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { TestInfo } from "@playwright/test";
import { openPlaza, snap } from "./helpers";
import {
  PLAZA,
  PLAZA_EMOTES,
  PLAZA_PAIR,
} from "../../packages/shared/src/plaza";

// Plaza emotes move the fighter's own arms, legs, head and tail
// (plaza-emote-moves.ts, drawn from its rig parts by plaza-rig.ts), not just
// a squash of its picture. The rig at rest must be the sprite; each emote
// is snapped mid-move as a strip of frames.
const PHONE = { width: 844, height: 390 };
/** At rest, at most this share of the painted blocks may differ (see
 *  rigVsSprite: outlines' anti-aliasing; a misplaced part moves many). */
const REST_LIMIT = 0.04;

/** Attach a picture to the report (and save it under VISUAL_SHOTS). */
async function keep(info: TestInfo, name: string, body: Buffer) {
  await info.attach(name, { body, contentType: "image/png" });
  const dir = process.env.VISUAL_SHOTS;
  if (dir) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${name}.png`), body);
  }
}

/**
 * How long a rig may take to be painted (ms). It is painted in the page's
 * quiet moments (plaza-paint-queue.ts), and a software renderer at 1440×900
 * leaves none: each step then waits out its patience, 1.7 s a look, behind the
 * bare fighter's three views and the townsfolk who emote. 10 to over 20 s in
 * the cloud container, where a phone's screen takes 1 to 3.
 */
const PAINTED_MS = 60_000;

/** Wait until body `who`'s rig is painted ("me", or a name). */
async function ready(page: Page, who = "me") {
  await expect
    .poll(
      () =>
        page.evaluate((who) => {
          const p = (window as any).__plaza;
          return p.rigReady(
            who === "me"
              ? p.P
              : [...p.others.values()].find((o: any) => o.name === who),
          );
        }, who),
      { timeout: PAINTED_MS, message: `the rig of "${who}" is painted` },
    )
    .toBe(true);
}
/** A strip of `ages` (seconds into the emote) of body `who` ("me" or a name). */
async function strip(
  page: Page,
  who: string,
  set: string,
  ages: number[],
  total: number,
  pair = false,
) {
  const shots: Buffer[] = [];
  for (const age of ages) {
    const clip = await page.evaluate(
      ([who, set, age, total, pair]) => {
        const p = (window as any).__plaza;
        const b =
          who === "me"
            ? p.P
            : [...p.others.values()].find((o: any) => o.name === who);
        if (pair) b.pairT = (total as number) - (age as number);
        b.emoteT = (total as number) - (age as number);
        if (!pair && b.emote !== set) p.showEmote(b, set);
        if (!pair) b.emoteT = (total as number) - (age as number);
        const c = p.worldClient(b.x, b.y - 40);
        return { x: c.x - 90, y: c.y - 90, width: 180, height: 150 };
      },
      [who, set, age, total, pair] as const,
    );
    // One frame, so the pose drawn is this moment's.
    await page.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => r(0))),
    );
    shots.push(await page.screenshot({ clip }));
  }
  return shots;
}

test("emotes move the fighter's limbs, and the rig at rest is the sprite", async ({
  page,
}, info) => {
  test.setTimeout(120_000);
  await page.setViewportSize(PHONE);
  const errors = await openPlaza(page);
  await ready(page);
  await page.evaluate(() => (window as any).__plaza.setZoom(1.6));
  // Put together at rest, the parts are the picture: nearly every painted
  // pixel matches (edges where two parts' anti-aliasing meet may differ).
  const cmp = await page.evaluate(() => {
    const p = (window as any).__plaza;
    return p.rigVsSprite(p.P);
  });
  expect(cmp).not.toBeNull();
  await keep(
    info,
    "rig-vs-sprite",
    Buffer.from(cmp!.url.split(",")[1], "base64"),
  );
  expect(cmp!.off / cmp!.painted).toBeLessThan(REST_LIMIT);

  // Each emote plays on the rig (not the sprite) while it lasts.
  for (const e of PLAZA_EMOTES) {
    await page.evaluate((e) => {
      const p = (window as any).__plaza;
      p.showEmote(p.P, e);
    }, e);
    await expect
      .poll(() =>
        page.evaluate(() =>
          (window as any).__plaza.rigged((window as any).__plaza.P),
        ),
      )
      .toBe(true);
    const frames = await strip(
      page,
      "me",
      e,
      [0.4, 0.6, 0.8, 1.0],
      PLAZA.emoteSeconds,
    );
    for (const [i, f] of frames.entries())
      await keep(info, `emote-${PLAZA_EMOTES.indexOf(e)}-${i}`, f);
  }
  // Ended: the sprite again.
  await page.evaluate(() => ((window as any).__plaza.P.emoteT = 0));
  await expect
    .poll(() =>
      page.evaluate(() =>
        (window as any).__plaza.rigged((window as any).__plaza.P),
      ),
    )
    .toBe(false);
  await snap(page, info, "plaza-emote-after-844x390");
  expect(errors).toEqual([]);
});

/** Rin, another player, a little to your right. */
async function meetRin(page: Page) {
  await page.evaluate(() => {
    const w = window as any,
      me = w.__plazaWorld.bodyOf("local");
    w.__plazaWorld.join("other", "acct-other", {
      name: "Rin",
      title: null,
      titleColor: null,
      level: 7,
      character: "astrabun",
      skin: null,
    });
    Object.assign(w.__plazaWorld.bodyOf("other"), { x: me.x + 110, y: me.y });
  });
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...(window as any).__plaza.others.values()].some(
          (b: any) => b.name === "Rin",
        ),
      ),
    )
    .toBe(true);
}

test("pair emotes: the two step in and reach for each other", async ({
  page,
}, info) => {
  test.setTimeout(120_000);
  await page.setViewportSize(PHONE);
  const errors = await openPlaza(page);
  await ready(page);
  await meetRin(page);
  // Rin's parts are painted at their first emote. A pair emote lasts two
  // seconds, less than that takes on a busy machine: painted before it.
  await page.evaluate(() => {
    const p = (window as any).__plaza;
    p.showEmote(
      [...p.others.values()].find((o: any) => o.name === "Rin"),
      "👋",
    );
  });
  await ready(page, "Rin");
  await page.evaluate(() => (window as any).__plaza.setZoom(1.6));
  for (const kind of ["highfive", "hug", "dance"]) {
    await page.evaluate((kind) => {
      const p = (window as any).__plaza,
        rin = [...p.others.values()].find((o: any) => o.name === "Rin");
      p.place({ face: rin.x >= p.P.x ? 1 : -1 });
      rin.face = -p.P.face;
      p.startPair(p.P, kind);
      p.startPair(rin, kind);
    }, kind);
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const p = (window as any).__plaza,
              rin = [...p.others.values()].find((o: any) => o.name === "Rin");
            return p.rigged(p.P) && p.rigged(rin);
          }),
        { timeout: 20_000 },
      )
      .toBe(true);
    for (const age of [0.5, 0.8, 1.2]) {
      // The moment and what it draws, read together: the screenshot of the
      // moment before can outlast the emote.
      const { clip, rigged, mine, hers } = await page.evaluate(
        async ([kind, age, total]) => {
          const p = (window as any).__plaza,
            rin = [...p.others.values()].find((o: any) => o.name === "Rin");
          for (const b of [p.P, rin]) {
            p.startPair(b, kind);
            b.pairT = b.emoteT = total - age;
          }
          // Two frames: one of them the Plaza has drawn this moment in.
          for (let i = 0; i < 2; i++)
            await new Promise((r) => requestAnimationFrame(r));
          const c = p.worldClient(p.P.x + 55, p.P.y - 40);
          return {
            clip: { x: c.x - 160, y: c.y - 95, width: 320, height: 160 },
            rigged: p.rigged(p.P) && p.rigged(rin),
            mine: p.P.rigStep,
            hers: rin.rigStep,
          };
        },
        [kind, age, PLAZA_PAIR.playSeconds] as const,
      );
      expect(rigged, `${kind} at ${age} s`).toBe(true);
      await keep(info, `pair-${kind}-${age}`, await page.screenshot({ clip }));
      if (age === 0.8) {
        // Each stepped toward the other, by the same amount.
        expect(mine, kind).toBeGreaterThan(5);
        expect(hers, kind).toBeCloseTo(mine, 0);
      }
    }
    await page.evaluate(() => {
      const p = (window as any).__plaza;
      for (const b of [p.P, ...p.others.values()]) b.pairT = b.emoteT = 0;
    });
  }
  expect(errors).toEqual([]);
});

// Every champion: its rig at rest is its sprite, and each move as a strip
// of frames (saved under VISUAL_SHOTS for the pull request).
const CHAMPIONS = [
  "voltkit",
  "cindrake",
  "tidefin",
  "auralynx",
  "lumoth",
  "mystowl",
  "terradon",
  "duskveil",
  "coilemur",
  "pyranda",
  "glacelle",
  "halcyra",
  "sunbara",
  "astrabun",
  "wombolder",
  "shadopus",
  "pangrove",
  "mossloth",
];
const MOVES = [...PLAZA_EMOTES, "highfive", "hug", "dance"];
test("every champion: the rig at rest is its sprite, and each move's frames", async ({
  page,
}, info) => {
  test.setTimeout(300_000);
  await page.setViewportSize(PHONE);
  const errors = await openPlaza(page);
  const off: Record<string, number> = {},
    moved: Record<string, number> = {};
  for (const id of CHAMPIONS) {
    let cmp: { url: string; off: number; painted: number } | null = null;
    await expect
      .poll(
        async () =>
          (cmp = await page.evaluate(
            (id) => (window as any).__plaza.rigVsSprite(id),
            id,
          )) !== null,
        { timeout: 30_000 },
      )
      .toBe(true);
    off[id] = cmp!.off / cmp!.painted;
    // The check sees a pose: the same fighter mid-wave differs plainly.
    const posed = await page.evaluate(
      (id) => (window as any).__plaza.rigVsSprite(id, 3, 0.6),
      id,
    );
    moved[id] = posed.off / posed.painted;
    await keep(
      info,
      `rest-${id}`,
      Buffer.from(cmp!.url.split(",")[1], "base64"),
    );
    for (const [i, key] of MOVES.entries()) {
      const pair = i >= PLAZA_EMOTES.length;
      const ages = pair ? [0.3, 0.6, 0.9, 1.2, 1.5] : [0.3, 0.5, 0.7, 0.9, 1.1];
      const url = await page.evaluate(
        ([id, key, ages]) => (window as any).__plaza.rigStrip(id, key, ages, 2),
        [id, key, ages] as const,
      );
      expect(url, `${id} ${key}`).not.toBeNull();
      if (process.env.VISUAL_SHOTS)
        await keep(
          info,
          `move-${id}-${i}`,
          Buffer.from(url.split(",")[1], "base64"),
        );
    }
  }
  if (process.env.EMOTE_COST_MEASURE)
    console.log(
      CHAMPIONS.map(
        (id) => `${id} rest ${off[id].toFixed(3)} wave ${moved[id].toFixed(3)}`,
      ).join("\n"),
    );
  for (const id of CHAMPIONS) {
    expect(off[id], `${id}: rig at rest vs sprite`).toBeLessThan(REST_LIMIT);
    expect(moved[id], `${id}: a wave differs`).toBeGreaterThan(REST_LIMIT * 2);
  }
  expect(errors).toEqual([]);
});

// Cheap enough for a crowd on an old phone: at 4x CPU slowdown, a fighter
// on its rig costs no more than a few times its sprite to draw, and only
// while it emotes (EMOTE_COST_MEASURE=1 prints the numbers).
test("a fighter on its rig is cheap to draw, at 4x CPU slowdown", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.setViewportSize(PHONE);
  const errors = await openPlaza(page);
  await ready(page);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const runs: { sprite: number; rig: number }[] = [];
  for (let i = 0; i < 7; i++)
    runs.push(
      await page.evaluate(() => {
        const p = (window as any).__plaza;
        return p.rigCost(p.P, 100);
      }),
    );
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  const med = (k: "sprite" | "rig") =>
    runs.map((r) => r[k]).sort((a, b) => a - b)[3];
  if (process.env.EMOTE_COST_MEASURE)
    console.log(
      `ms per fighter at 4x: sprite ${med("sprite").toFixed(3)}, rig ${med("rig").toFixed(3)}`,
    );
  // Measured 1.6x the sprite (nine pictures, trimmed to what they paint,
  // against one; untrimmed it was 6x), and only while an emote plays. The
  // limit leaves room for a busy machine's noise.
  expect(med("rig")).toBeLessThan(med("sprite") * 3);
  expect(errors).toEqual([]);
});

// The Plaza while you emote, at the small phones (one with a Dynamic
// Island inset) and a desktop: the moving fighter, its bubble and the HUD.
for (const viewport of [
  { width: 667, height: 375, inset: null },
  { width: 844, height: 390, inset: null },
  {
    width: 852,
    height: 393,
    inset: { left: 59, right: 59, bottom: 21, top: 0 },
  },
  { width: 1440, height: 900, inset: null },
]) {
  test(`emoting on the Plaza at ${viewport.width}x${viewport.height}${viewport.inset ? " with a Dynamic Island" : ""}`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    const phone = viewport.width < 1000;
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      isMobile: phone,
      hasTouch: phone,
    });
    try {
      const page = await context.newPage();
      const errors = await openPlaza(page);
      if (viewport.inset)
        await page.evaluate((inset) => {
          for (const [key, value] of Object.entries(inset))
            document.documentElement.style.setProperty(
              `--safe-${key}`,
              `${value}px`,
            );
        }, viewport.inset);
      await ready(page);
      for (const [e, age] of [
        ["👋", 0.6],
        ["🔥", 0.95],
      ] as const) {
        await page.evaluate(
          ([e, age, total]) => {
            const p = (window as any).__plaza;
            p.showEmote(p.P, e);
            p.P.emoteT = total - age;
          },
          [e, age, PLAZA.emoteSeconds] as const,
        );
        await expect
          .poll(() =>
            page.evaluate(() =>
              (window as any).__plaza.rigged((window as any).__plaza.P),
            ),
          )
          .toBe(true);
        await snap(
          page,
          info,
          `plaza-emote-${PLAZA_EMOTES.indexOf(e)}-${viewport.width}x${viewport.height}`,
        );
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

// Reduce motion: the same gestures, smaller and slower, nothing hops.
test("Reduce motion: a calmer emote, feet on the ground", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize(PHONE);
  const errors = await openPlaza(page);
  await ready(page);
  for (const key of ["🔥", "💃", "👋"]) {
    const strip = (calm: boolean) =>
      page.evaluate(
        ({ key, calm }) =>
          (window as any).__plaza.rigStrip(
            "voltkit",
            key,
            [0.3, 0.6, 0.9, 1.2],
            2,
            calm,
          ) as string | null,
        { key, calm },
      );
    // Nobody here wears the bare look, so it is painted once asked for.
    await expect.poll(() => strip(false), { timeout: 60_000 }).not.toBeNull();
    const full = (await strip(false))!,
      calm = (await strip(true))!;
    await keep(
      info,
      `calm-${PLAZA_EMOTES.indexOf(key)}-full`,
      Buffer.from(full.split(",")[1], "base64"),
    );
    await keep(
      info,
      `calm-${PLAZA_EMOTES.indexOf(key)}`,
      Buffer.from(calm.split(",")[1], "base64"),
    );
  }
  // The Plaza itself plays the calm version: no hop in the jump.
  await page.evaluate(() => {
    const p = (window as any).__plaza;
    p.showEmote(p.P, "🔥");
    p.P.emoteT = 2.6 - 0.25;
  });
  await expect
    .poll(() => page.evaluate(() => (window as any).__plaza.P.pose?.y))
    .toBe(0);
  expect(errors).toEqual([]);
});

// A paw that holds an umbrella or a leaf up (skins/free-paw.ts) keeps it
// beside the head: it turned with the wave, over behind the head.
test("a leaf held up stays beside the head through a wave", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  const errors = await openPlaza(page);
  const strip = () =>
    page.evaluate(() =>
      (window as any).__plaza.rigStrip("terradon", "👋", [0.75], 2, false, {
        skin: "terradon-rainy-day",
        stage: 3,
      }),
    );
  await expect.poll(strip, { timeout: 60_000 }).not.toBeNull();
  const green = await page.evaluate(
    async (url) => {
      const image = new Image();
      image.src = url;
      await image.decode();
      const c = document.createElement("canvas");
      c.width = image.width;
      c.height = image.height;
      const g = c.getContext("2d")!;
      g.drawImage(image, 0, 0);
      // Past the head, on the umbrella paw's side.
      const x = Math.round(c.width * 0.74);
      const { data } = g.getImageData(x, 0, c.width - x, c.height);
      let n = 0;
      for (let i = 0; i < data.length; i += 4)
        if (data[i + 1] > data[i] + 50 && data[i + 1] > data[i + 2] + 50) n++;
      return n;
    },
    await strip(),
  );
  expect(green, "the leaf's green past the head").toBeGreaterThan(150);
  expect(errors).toEqual([]);
});

test("a hug turns an umbrella away from the partner, and back after it", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  const errors = await openPlaza(page);
  await page.evaluate(() => {
    const { P } = (window as any).__plaza;
    P.character = "cindrake";
    P.skin = { skin: "cindrake-rainy-day", stage: 3 };
  });
  /** Which way you are drawn, against the way you face. */
  const drawn = (hugging: boolean) =>
    page.evaluate((hugging) => {
      const p = (window as any).__plaza;
      if (hugging) p.startPair(p.P, "hug");
      else p.P.pairT = p.P.emoteT = 0;
      return new Promise((done) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() =>
            done([p.rigged(p.P), p.P.look.face * p.P.face]),
          ),
        ),
      );
    }, hugging);
  await expect.poll(() => drawn(true), { timeout: 60_000 }).toEqual([true, -1]);
  await expect.poll(() => drawn(false)).toEqual([false, 1]);
  expect(errors).toEqual([]);
});

test("a high five brings a pair as near as their drawn paws reach", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  const errors = await openPlaza(page);
  const src = `/@fs${process.cwd()}/apps/client/src/plaza/`;
  // An empty paw, and the other one of a fighter with an umbrella up.
  for (const [id, skin, arm] of [
    ["voltkit", null, "armL"],
    ["pangrove", "pangrove-rainy-day", "armR"],
  ] as const) {
    await page.evaluate(
      ([id, skin]) => {
        const p = (window as any).__plaza;
        p.P.character = id;
        p.P.skin = skin && { skin, stage: 3 };
      },
      [id, skin] as const,
    );
    const apart = () =>
      page.evaluate(
        async ([src, id, skin, arm]) => {
          const p = (window as any).__plaza,
            { pairMeet } = await import(`${src}plaza-clap.ts`),
            { drawPlazaRig, rigEmote } = await import(`${src}plaza-rig.ts`),
            { EMOTE_MOVES } = await import(`${src}plaza-emote-moves.ts`),
            { PLAZA_SPRITE_PX: s, PLAZA_SPRITE_TOP: top } = await import(
              `${src}plaza-cosmetics.ts`
            );
          p.startPair(p.P, "highfive");
          await new Promise(requestAnimationFrame);
          const rig = p.P.rig,
            move = EMOTE_MOVES.highfive;
          if (!p.rigged(p.P) || rig.id !== id || !rig.low.armL !== !skin)
            return "not drawn yet";
          // That arm alone, at the clap.
          const k = 4,
            c = document.createElement("canvas");
          c.width = c.height = s * 2 * k;
          const g = c.getContext("2d", { willReadFrequently: true })!;
          g.scale(k, k);
          const only = {
            ...rig,
            parts: rig.parts.filter((part: any) => part.arm === arm),
          };
          const pose = rigEmote(rig, move, move.clapAt, 2 - move.clapAt);
          drawPlazaRig(g, only, pose, s, s * 1.5, s, top, -1);
          const { data, width } = g.getImageData(0, 0, c.width, c.height);
          let out = 0;
          for (let i = 3; i < data.length; i += 4)
            if (data[i] > 128) {
              const x = (((i - 3) / 4) % width) / k - s;
              out = Math.max(out, arm === "armL" ? -x : x);
            }
          // Pressed together a little; never short of each other.
          const press = out - pairMeet(move, rig, rig) / 2;
          return press > -0.5 && press < 3 ? "touching" : `press: ${press} px`;
        },
        [src, id, skin, arm] as const,
      );
    await expect.poll(apart, { timeout: 60_000 }).toBe("touching");
  }
  expect(errors).toEqual([]);
});

test("one shadow through every emote, always under the body", async ({
  page,
}) => {
  test.setTimeout(240_000);
  await page.setViewportSize(PHONE);
  // Every shadow the Plaza draws, where it lands (canvas px).
  await page.addInitScript(() => {
    const w = window as any,
      draw = CanvasRenderingContext2D.prototype.ellipse;
    w.__marks = [];
    CanvasRenderingContext2D.prototype.ellipse = function (
      ...a: Parameters<typeof draw>
    ) {
      const m = this.getTransform(),
        mark = {
          x: m.a * a[0] + m.c * a[1] + m.e,
          y: m.b * a[0] + m.d * a[1] + m.f,
        };
      // (The Plaza's own is soft; a picture's was a flat dark one.)
      if (
        this.fillStyle instanceof CanvasGradient ||
        /^rgba\((0, 0, 0|6, 13, 36), /.test(this.fillStyle as string)
      )
        w.__marks.push(mark);
      return draw.apply(this, a);
    };
  });
  const errors = await openPlaza(page);
  await meetRin(page);
  const play = (kind: string, pair: boolean) =>
    page.evaluate(
      async ([kind, pair]) => {
        const w = window as any,
          p = w.__plaza,
          b = p.P,
          rin = [...p.others.values()].find((o: any) => o.name === "Rin"),
          frame = () => new Promise(requestAnimationFrame);
        for (const o of pair ? [b, rin] : [b])
          if (pair) p.startPair(o, kind);
          else p.showEmote(o, kind);
        await frame();
        await frame();
        if (!p.rigged(b)) return "not drawn yet";
        const wrong = new Set<string>();
        let frames = 0,
          far = 0;
        while (b.emoteT > 0 || b.pairT > 0) {
          w.__marks = [];
          await frame();
          frames++;
          const step = b.look.x - b.x,
            canvas = document.querySelector<HTMLCanvasElement>("#pz-cv")!,
            box = canvas.getBoundingClientRect(),
            spot = p.worldClient(b.x, b.y),
            // The camera's zoom, then the canvas's pixels.
            zoom = p.worldClient(b.x + 1, b.y).x - spot.x,
            px = canvas.width / box.width,
            shadows = w.__marks
              .map(({ x, y }: any) => [
                (x / px + box.left - spot.x) / zoom,
                (y / px + box.top - spot.y) / zoom,
              ])
              // (From where you stand to where the body is, with room.)
              .filter(
                ([x, y]: number[]) =>
                  Math.abs(y) < 14 &&
                  x > Math.min(0, step) - 14 &&
                  x < Math.max(0, step) + 14,
              );
          far = Math.max(far, Math.abs(step));
          if (shadows.length !== 1) wrong.add(`${shadows.length} shadows`);
          else if (Math.abs(shadows[0][0] - step) > 8)
            wrong.add("the shadow is off the body");
        }
        if (pair && far < 5) return "no step to the partner";
        return frames > 3 && !wrong.size ? "one" : [...wrong].join(", ");
      },
      [kind, pair] as const,
    );
  for (const [kind, pair] of [
    ["highfive", true],
    ["hug", true],
    ["dance", true],
    ["👋", false],
    ["🔥", false],
    ["😂", false],
  ] as const)
    // (Asked again when a passer-by's shadow crossed yours.)
    await expect
      .poll(() => play(kind, pair), { message: kind, timeout: 60_000 })
      .toBe("one");
  expect(errors).toEqual([]);
});
