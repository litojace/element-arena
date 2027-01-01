import { expect, test } from "@playwright/test";
import { openPlaza } from "./helpers";

/**
 * What a costume has Pyranda or Sunbara hug (a cake, a cabbage, a pail) stands
 * on the one paw that has it in every picture of an emote: its foot touches
 * that paw, and some of the paw is in sight (owner, 31 Dec). Measured on the
 * arm by itself, so that neither the body nor the other arm can stand in.
 */
const LOOKS = [
  "pyranda-abyssal-expedition",
  "pyranda-afterburner",
  "pyranda-neon-campus",
  "sunbara-alma-mexicana",
  "sunbara-arirang",
  "sunbara-hon-viet",
  "sunbara-hua-yun",
  "sunbara-neon-campus",
  "sunbara-nova-vanguard",
  "sunbara-solar-mech",
  "sunbara-starlight-idol",
  "sunbara-stars-stripes",
  "sunbara-wa-no-kokoro",
];
/** Pictures of each emote, seconds. */
const AGES = Array.from({ length: 20 }, (_, i) => i * 0.08);
/** Its foot is at most this far from the paw, and at least so much of the paw
 *  shows round it (px and px² of the Plaza's sprite). */
const TOUCHES = 0.5,
  PAW_IN_SIGHT = 5;
/** Canvas px to one px of the Plaza's sprite. */
const SCALE = 4;

test("what is hugged stands on its paw in every picture of a dance", async ({
  page,
}) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 844, height: 390 });
  await openPlaza(page);
  const src = `/@fs${process.cwd()}/apps/client/src/plaza/`;
  const seen = await page.evaluate(
    async ([src, looks, ages, k]) => {
      const { drawPlazaRig, rigEmote, plazaRig } = await import(
        `${src}plaza-rig.ts`
      );
      const { EMOTE_MOVES } = await import(`${src}plaza-emote-moves.ts`);
      const { PLAZA_SPRITE_PX: s, PLAZA_SPRITE_TOP: top } = await import(
        `${src}plaza-cosmetics.ts`
      );
      const wide = s * 1.5 * k,
        tall = s * 1.45 * k;
      const canvas = Object.assign(document.createElement("canvas"), {
        width: wide,
        height: tall,
      });
      const g = canvas.getContext("2d", { willReadFrequently: true })!;
      const pixels = (rig: unknown, pose: unknown) => {
        g.clearRect(0, 0, wide, tall);
        g.save();
        g.scale(k, k);
        g.translate(wide / k / 2, s * 1.25);
        drawPlazaRig(g, rig, pose, 0, 0, s, top, -1);
        g.restore();
        return g.getImageData(0, 0, wide, tall).data;
      };
      /** How many px from the arm the nearest of these is, up to FAR. */
      const FAR = 8 * k;
      const apart = (spots: [number, number][], arm: Uint8ClampedArray) => {
        for (let r = 0; r <= FAR; r++)
          for (const [x, y] of spots)
            for (let d = -r; d <= r; d++)
              for (const [a, b] of [
                [x + d, y - r],
                [x + d, y + r],
                [x - r, y + d],
                [x + r, y + d],
              ])
                if (arm[(b * wide + a) * 4 + 3]! > 200) return r;
        return Infinity;
      };
      const out: {
        at: string;
        gap: number;
        paw: number;
        alone: boolean;
        grips: boolean;
      }[] = [];
      for (const skin of looks)
        for (const view of ["down", "left"])
          for (const kind of ["💃", "👏"]) {
            const look = { skin, stage: 1 },
              rig = plazaRig(skin.split("-")[0], look, view, true),
              until = Date.now() + 60_000;
            while (!rig.ready) {
              if (Date.now() > until) throw new Error(`not painted: ${skin}`);
              await new Promise((done) => setTimeout(done, 50));
            }
            const part = rig.parts.find((p: { hugged?: unknown }) => p.hugged);
            if (!part) throw new Error(`nothing hugged: ${skin} ${view}`);
            const withIt = { ...rig, parts: [part] },
              without = { ...rig, parts: [{ ...part, hugged: undefined }] };
            let raised: Record<string, boolean> | undefined;
            for (const age of ages) {
              const pose = rigEmote(rig, EMOTE_MOVES[kind], age, 2 - age);
              pose.raised = raised;
              const both = pixels(withIt, pose),
                arm = pixels(without, pose);
              raised = pose.raised;
              // The thing's pixels in sight, and its lowest row of them.
              const isThing = (i: number) =>
                [0, 1, 2, 3].some(
                  (c) => Math.abs(both[i + c] - arm[i + c]) > 24,
                );
              const thing: [number, number][] = [],
                bare: [number, number][] = [];
              for (let y = 0; y < tall; y++)
                for (let x = 0; x < wide; x++) {
                  const i = (y * wide + x) * 4;
                  if (isThing(i)) thing.push([x, y]);
                  else if (arm[i + 3]! > 200) bare.push([x, y]);
                }
              const foot = Math.max(...thing.map(([, y]) => y)),
                grips = !raised?.armL && rig.redesign.hugsHeld === "grips",
                // All of it can touch a paw that grips it, its foot one under it.
                row = grips ? thing : thing.filter(([, y]) => y > foot - 2 * k),
                mid = row.reduce((sum, [x]) => sum + x, 0) / row.length;
              const gap = row.length ? apart(row, arm) : Infinity;
              const near = 6 * k;
              out.push({
                at: `${skin} ${view} ${kind} ${age.toFixed(2)}`,
                gap: gap / k,
                paw:
                  bare.filter(([x, y]) => Math.hypot(x - mid, y - foot) < near)
                    .length /
                  (k * k),
                alone: view === "down" && !!(raised?.armL || raised?.armR),
                grips,
              });
            }
          }
      return out;
    },
    [src, LOOKS, AGES, SCALE] as const,
  );
  // One paw has it alone once either arm is up; until then it is between the
  // two, or behind the near one in profile.
  const alone = seen.filter((one) => one.alone);
  expect(new Set(alone.map(({ at }) => at.split(" ")[0])).size).toBe(
    LOOKS.length,
  );
  expect(alone.filter(({ gap }) => gap > TOUCHES)).toEqual([]);
  // A paw that grips it is in front of it, in sight anyway.
  expect(
    alone.filter(({ grips, paw }) => !grips && paw < PAW_IN_SIGHT),
  ).toEqual([]);
});
