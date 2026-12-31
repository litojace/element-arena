import { expect, test, type Page } from "@playwright/test";
import { openBossReview } from "./boss-review-page";
import { CLASSIC } from "./cast";

// The Storm Twins are vector art (boss-vector-twins.ts, boss-vector-twins-rig.ts),
// like Tidewyrm (tidelotl.spec.ts): one atlas holds both twins' pieces (one
// per phase in version 1, one for all of them in 2.0); each twin has its own
// rig and facing, posed every frame.
const atlasIn = (phase: number) =>
  `vtwins-atlas-${CLASSIC ? phase : "umbrella"}`;
/** Its largest piece, which leads the rest: the bell, or the umbrella's cloth. */
const BODY = CLASSIC ? "head" : "cloth";
/** Its eyes: one picture of both in 2.0. */
const EYES = CLASSIC ? "eyen" : "eyes";
const SHOTS = process.env.VISUAL_SHOTS;
/** Set the twins' state and draw them for `frames` frames from `clock`. */
const draw = (
  page: Page,
  o: {
    phase?: number;
    clock: number;
    frames?: number;
    step?: number;
    angles?: [number, number];
    reduced?: boolean;
    setup?: string;
  },
) =>
  page.evaluate(
    ({ phase, clock, frames, step, angles, reduced, setup }) => {
      const r = (window as any).__bossReview,
        row = r.rows.find((x: any) => x.id === "storm-twins"),
        twins = row.state.raid.twins.map((t: any) =>
          row.state.players.find((p: any) => p.id === t.id),
        );
      if (angles) twins.forEach((p: any, i: number) => (p.angle = angles[i]));
      if (setup) new Function("row", "twins", setup)(row, twins);
      for (let n = 0; n < frames; n++)
        r.frame(phase, clock + n * step, reduced, ["storm-twins"]);
    },
    {
      phase: o.phase ?? 1,
      clock: o.clock,
      frames: o.frames ?? 1,
      step: o.step ?? 0.05,
      angles: o.angles,
      reduced: o.reduced ?? false,
      setup: o.setup,
    },
  );
const rigs = (page: Page) =>
  page.evaluate(() => {
    const r = (window as any).__bossReview,
      scene = r.rows[0].g.scene;
    const one = (twin: number) => {
      const root = scene.children.list.find(
        (o: any) => o.name === `vector-boss-twin-${twin}`,
      );
      const parts: Record<string, any> = {};
      for (const o of root?.list.flatMap((c: any) => c.list ?? []) ?? [])
        if (o.visible && o.type === "Image")
          parts[o.name.replace("vector-part-", "")] = {
            x: o.x,
            y: o.y,
            alpha: o.alpha,
            frame: o.frame.name,
            texture: o.texture.key,
          };
      return {
        visible: !!root?.visible,
        facing: root?.getData("facing"),
        view: root?.getData("view"),
        depth: root?.depth,
        /** How far its body is turned over (rad). */
        turned: root?.list
          .flatMap((c: any) => c.list ?? [])
          .find((o: any) => /^vector-part-(cloth|head)$/.test(o.name))
          ?.rotation,
        ring:
          root?.list.find((o: any) => o.name === "vector-boss-front")
            ?.commandBuffer.length ?? -1,
        parts,
      };
    };
    return {
      twins: [one(0), one(1)],
      textures: r.game.textures
        .getTextureKeys()
        .filter((k: string) => k.startsWith("vtwins-")),
      painted: r.game.textures
        .getTextureKeys()
        .filter(
          (k: string) => k.startsWith("raid-") && k.includes("storm-twins"),
        ),
    };
  });
const ids = (parts: Record<string, any>, re: RegExp) =>
  Object.keys(parts).filter((id) => re.test(id));
/** A close look at the twins (only with VISUAL_SHOTS set). */
const shot = async (page: Page, name: string) => {
  if (!SHOTS) return;
  const box = await page.evaluate(() => {
    const r = (window as any).__bossReview,
      row = r.rows.find((x: any) => x.id === "storm-twins");
    return { x: row.g.x, y: row.g.y };
  });
  await page.screenshot({
    path: `${SHOTS}/twins-game-${name}.png`,
    clip: { x: box.x - 300, y: box.y - 270, width: 600, height: 340 },
  });
};

test("the Storm Twins are vector art from the battle's own state, each in eight facings", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 2000 });
  const requests: string[] = [];
  const errors = await openBossReview(page, requests);
  await draw(page, { clock: 0, angles: [Math.PI / 2, Math.PI / 2], frames: 3 });
  const front = await rigs(page);
  await shot(page, "front");
  // No painted atlas is downloaded or kept for them.
  expect(front.painted).toEqual([]);
  expect(
    requests.filter((u) => /raid-(whole|directions)-storm-twins/.test(u)),
  ).toEqual([]);
  expect(front.textures).toEqual([atlasIn(1)]);
  for (const [i, t] of front.twins.entries()) {
    const pre = i ? "ck" : "fz";
    expect(t.visible).toBe(true);
    expect(t.facing).toBe(0);
    expect(t.view).toBe("front");
    // Version 1: one bell, six tentacles, a curl, two eyes and a mouth. 2.0:
    // an umbrella each: cloth on a pole with a rod above, eight wires' ends.
    if (CLASSIC) {
      expect(t.parts.head.frame).toBe(`${pre}_bell`);
      expect(t.parts.curl.frame).toBe(`${pre}_curl`);
      expect(t.parts.eyef).toBeTruthy();
    } else {
      expect(t.parts.cloth.frame).toMatch(new RegExp(`^${pre}_`));
      expect(t.parts.pole.frame).toBe(`${pre}_pole_0`);
      expect(t.parts.rod.frame).toBe(`${pre}_rod`);
    }
    expect(ids(t.parts, CLASSIC ? /^tent\d$/ : /^wire\d$/)).toHaveLength(
      CLASSIC ? 6 : 8,
    );
    expect(t.parts[EYES] && t.parts.mouth).toBeTruthy();
    expect(
      Object.values(t.parts).every((p: any) => p.texture === atlasIn(1)),
    ).toBe(true);
  }
  // Fizz laughs with arched eyes; Crackle glowers under a flat lid.
  const [fizz, crackle] = front.twins.map((t) => t.parts);
  expect(fizz[EYES].frame).toBe(
    CLASSIC ? "fz_eye_front_idle" : "fz_eyes_0_idle",
  );
  expect(fizz.mouth.frame).toBe(
    CLASSIC ? "fz_mouth_front_smile" : "fz_mouth_0_smile",
  );
  expect(crackle.mouth.frame).toBe(
    CLASSIC ? "ck_mouth_front_smile" : "ck_mouth_0_smile",
  );

  // Each twin turns on its own: eight facings, one per 45 degrees.
  const seen: number[][] = [[], []];
  for (let i = 0; i < 8; i++) {
    const yaw = (i * Math.PI) / 4;
    await draw(page, {
      clock: 1 + i,
      angles: [Math.PI / 2 - yaw, Math.PI / 2 + yaw],
      frames: 6,
    });
    const now = await rigs(page);
    seen[0].push(now.twins[0].facing);
    seen[1].push(now.twins[1].facing);
    if (i === 1 || i === 2) await shot(page, `facing-${i}`);
  }
  expect(seen[0]).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  expect(seen[1]).toEqual([0, 7, 6, 5, 4, 3, 2, 1]);
  // Three-quarter: a near and a narrower far eye; side on, one profile eye;
  // from behind, no face at all.
  await draw(page, {
    clock: 10,
    angles: [Math.PI / 4, Math.PI / 2],
    frames: 6,
  });
  const tq = (await rigs(page)).twins[0];
  if (CLASSIC) {
    expect(tq.parts.eyen.frame).toBe("fz_eye_near_idle");
    expect(tq.parts.eyef.frame).toBe("fz_eye_far_idle");
  } else expect(tq.parts.eyes.frame).toBe("fz_eyes_1_idle");
  await draw(page, { clock: 11, angles: [0, Math.PI / 2], frames: 6 });
  const side = (await rigs(page)).twins[0];
  expect(side.view).toBe("side");
  expect(side.parts[EYES].frame).toBe(
    CLASSIC ? "fz_eye_side_idle" : "fz_eyes_2_idle",
  );
  expect(side.parts.eyef).toBeUndefined();
  await draw(page, {
    clock: 12,
    angles: [-Math.PI / 2, Math.PI / 2],
    frames: 8,
  });
  const back = (await rigs(page)).twins[0];
  expect(back.facing).toBe(4);
  expect(ids(back.parts, /^(eye|mouth)/)).toEqual([]);
  expect(
    back.parts[BODY] && back.parts[CLASSIC ? "curl" : "pole"],
  ).toBeTruthy();
  expect(errors).toEqual([]);
});

test("exposed cores show the ring; a downed twin sinks and fades; beaten, both sink", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 2000 });
  const errors = await openBossReview(page, []);
  await draw(page, { clock: 0, angles: [Math.PI / 2, Math.PI / 2], frames: 6 });
  const calm = await rigs(page);
  expect(calm.twins.map((t) => t.ring)).toEqual([0, 0]);

  // Exposed: startled eyes (blown inside out in 2.0, so dizzy ones) and the
  // weak point's ring, on that twin only.
  await draw(page, {
    clock: 1,
    frames: 6,
    setup: "row.state.raid.twins[1].exposedUntil = 99",
  });
  const exposed = await rigs(page);
  await shot(page, "exposed");
  expect(exposed.twins[0].ring).toBe(0);
  expect(exposed.twins[1].ring).toBeGreaterThan(0);
  expect(exposed.twins[1].parts[EYES].frame).toMatch(
    CLASSIC ? /^ck_.*_wide$/ : /^ck_.*_dizzy$/,
  );
  expect(exposed.twins[0].parts[EYES].frame).toMatch(/^fz_.*_idle$/);

  // Staggered: dizzy eyes and stars on both.
  await draw(page, {
    clock: 2,
    frames: 6,
    setup:
      "row.state.raid.twins[1].exposedUntil = 0; row.state.raid.staggerUntil = 99",
  });
  const dizzy = await rigs(page);
  await shot(page, "stagger");
  for (const t of dizzy.twins) {
    expect(t.parts[EYES].frame).toMatch(/_dizzy$/);
    expect(ids(t.parts, /^star\d$/)).toHaveLength(3);
  }

  // One twin down, waiting to be revived: its eyes shut, sunk lower and faded;
  // in 2.0 folded up and tipped over.
  await draw(page, {
    clock: 3,
    frames: 30,
    setup:
      "row.state.raid.staggerUntil = 0; twins[0].hp = 0; row.state.raid.twins[0].fallenAt = row.state.time",
  });
  const down = await rigs(page);
  await shot(page, "one-down");
  expect(down.twins[0].parts[EYES].frame).toMatch(/^fz_.*_closed$/);
  if (CLASSIC) {
    expect(down.twins[0].parts[BODY].alpha).toBeLessThan(0.7);
    expect(down.twins[0].parts[BODY].y).toBeGreaterThan(
      calm.twins[0].parts[BODY].y + 25,
    );
  } else {
    expect(down.twins[0].parts.cloth.frame).toMatch(/^fz_cloth_folded_/);
    expect(Math.abs(down.twins[0].turned)).toBeGreaterThan(0.25);
  }
  expect(down.twins[1].parts[BODY].alpha).toBe(1);
  expect(down.twins[1].parts[EYES].frame).not.toMatch(/closed/);

  // Revived, then both beaten: both sink with their eyes shut; in 2.0 they
  // fold up and lean on each other.
  await draw(page, { clock: 5, frames: 6, setup: "twins[0].hp = 500" });
  expect((await rigs(page)).twins[0].parts[BODY].alpha).toBe(1);
  await draw(page, {
    clock: 6,
    frames: 50,
    setup:
      'row.state.raid.result = "victory"; twins.forEach((p) => (p.hp = 0))',
  });
  const beaten = await rigs(page);
  await shot(page, "defeat");
  for (const [i, t] of beaten.twins.entries()) {
    expect(t.ring).toBe(0);
    if (CLASSIC) {
      expect(t.parts[EYES].frame).toMatch(/_closed$/);
      expect(t.parts[BODY].y).toBeGreaterThan(calm.twins[i].parts[BODY].y + 45);
    } else {
      expect(t.parts.cloth.frame).toMatch(/folded/);
      // Each toward the other: Fizz, on the left, tips right.
      expect(t.turned * (i ? -1 : 1)).toBeGreaterThan(0.03);
    }
  }
  expect(errors).toEqual([]);
});

/** The body of one twin, frame by frame (30 a second) from `clock` on. */
async function bodyOver(
  page: Page,
  twin: 0 | 1,
  o: { clock: number; frames: number; setup?: string; reduced?: boolean },
) {
  const seen: { y: number; alpha: number; turned: number; frame: string }[] =
    [];
  for (let n = 0; n < o.frames; n++) {
    await draw(page, {
      clock: o.clock + n / 30,
      reduced: o.reduced,
      setup: n ? undefined : o.setup,
    });
    const { parts, turned } = (await rigs(page)).twins[twin],
      { y, alpha, frame } = parts[BODY];
    seen.push({ y, alpha, turned, frame });
  }
  return seen;
}
/** The most a twin tips in one frame, getting up or falling (rad). */
const TIPS = 0.08;
/** The most one frame changes. */
const biggest = (values: number[]) =>
  Math.max(...values.slice(1).map((v, i) => Math.abs(v - values[i])));

for (const [name, twin] of [
  ["Fizz", 0],
  ["Crackle", 1],
] as const)
  test(`${name} gets up again over several frames, and can fall in the middle of it`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1600, height: 2000 });
    const errors = await openBossReview(page, []);
    const falls = `twins[${twin}].hp = 0; row.state.raid.twins[${twin}].fallenAt = row.state.time`,
      revived = `twins[${twin}].hp = 500; row.state.raid.twins[${twin}].fallenAt = undefined`;
    await draw(page, { clock: 0, angles: [Math.PI / 2, Math.PI / 2] });
    const down = await bodyOver(page, twin, {
      clock: 1,
      frames: 30,
      setup: falls,
    });
    const rise = [
      down.at(-1)!,
      ...(await bodyOver(page, twin, { clock: 2, frames: 18, setup: revived })),
    ];
    // Down to up is 40 rig units and half its opacity, or in 2.0 a tipped,
    // folded umbrella set upright and open: never in one frame.
    if (CLASSIC) expect(rise[0].y - rise.at(-1)!.y).toBeGreaterThan(25);
    else {
      expect(Math.abs(rise[0].turned)).toBeGreaterThan(0.25);
      expect(rise[0].frame).toContain("folded");
      expect(Math.abs(rise.at(-1)!.turned)).toBeLessThan(0.1);
      expect(rise.at(-1)!.frame).not.toContain("folded");
    }
    expect(biggest(rise.map((b) => b.turned))).toBeLessThan(TIPS);
    expect(biggest(rise.map((b) => b.y))).toBeLessThan(12);
    expect(biggest(rise.map((b) => b.alpha))).toBeLessThan(0.2);
    // It can be hit from the start: whole by 0.2 s.
    expect(rise[8].alpha).toBe(1);

    await bodyOver(page, twin, { clock: 3, frames: 30, setup: falls });
    const half = await bodyOver(page, twin, {
      clock: 4,
      frames: 6,
      setup: revived,
    });
    const again = [
      half.at(-1)!,
      ...(await bodyOver(page, twin, { clock: 4.2, frames: 30, setup: falls })),
    ];
    expect(biggest(again.map((b) => b.y))).toBeLessThan(12);
    expect(biggest(again.map((b) => b.alpha))).toBeLessThan(0.2);
    expect(biggest(again.map((b) => b.turned))).toBeLessThan(TIPS);
    if (CLASSIC) expect(again.at(-1)!.alpha).toBeLessThan(0.7);
    else expect(again.at(-1)!.frame).toContain("folded");

    // Reduce motion: it fades back in, and rides up no part of the way.
    const calm = await bodyOver(page, twin, {
      clock: 5.2,
      frames: 18,
      setup: revived,
      reduced: true,
    });
    expect(biggest(calm.map((b) => b.alpha))).toBeLessThan(0.3);
    // Two poses, down and up: nothing between them.
    const poses = calm.map((b) => `${Math.round(b.y)} ${b.turned.toFixed(2)}`);
    expect(new Set(poses).size).toBe(2);
    expect(errors).toEqual([]);
  });

test("phases keep one atlas for both twins; reduced motion holds them still", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 2000 });
  const errors = await openBossReview(page, []);
  await draw(page, { clock: 0, angles: [Math.PI / 2, Math.PI / 2], frames: 3 });
  expect((await rigs(page)).textures).toEqual([atlasIn(1)]);
  await draw(page, { phase: 3, clock: 1, frames: 4 });
  const three = await rigs(page);
  await shot(page, "phase3");
  expect(three.textures).toEqual([atlasIn(3)]);
  for (const t of three.twins)
    expect(
      Object.values(t.parts).every((p: any) => p.texture === atlasIn(3)),
    ).toBe(true);
  await draw(page, { phase: 1, clock: 2, frames: 2, reduced: true });
  const a = await rigs(page);
  await draw(page, { phase: 1, clock: 7, frames: 2, reduced: true });
  const b = await rigs(page);
  expect(b.twins.map((t) => t.parts)).toEqual(a.twins.map((t) => t.parts));
  expect(errors).toEqual([]);
});
