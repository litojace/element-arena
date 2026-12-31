import { expect, test } from "@playwright/test";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Pets move part by part (pets/pet-rig.ts, owner 4 Dec: "đầy đủ hành động
// sinh động uyển chuyển như tướng"). At rest the parts put together must be
// the pet's picture, for every skin; and in motion each part stays on its
// joint (a sheet of poses to look over: VISUAL_SHOTS). Every view too: its
// face, side and back (owner, 4 Dec: "đủ góc và hướng như tướng"), and the
// three-quarters between (owner, 4 Dec: "vẽ thêm góc 3/4").

const here = dirname(fileURLToPath(import.meta.url));
const src = (p: string) => "/@fs" + resolve(here, "../../apps/client/src", p);
const MODULES = {
  paint: src("pets/pet-paint.ts"),
  rig: src("pets/pet-rig.ts"),
  kept: src("pet-redesign/moves/kept.ts"),
  pets: "/@fs" + resolve(here, "../../packages/shared/src/pets.ts"),
};

test("a pet's parts at rest are its picture, for every skin and view", async ({
  page,
}) => {
  test.setTimeout(360_000);
  await page.goto("/");
  const result = await page.evaluate(async (m) => {
    const { paintPet, paintPetParts, PET_PART_SCALE, PET_STILL_BOX } =
      await import(m.paint);
    const { PET_SKIN_BY_ID } = await import(m.pets);
    // What a pet keeps for its moves isn't shown at rest.
    const { isKept } = await import(m.kept);
    const PET_SKINS = Object.values(PET_SKIN_BY_ID) as any[];
    const VIEWS = ["front", "front3q", "side", "back3q", "back"];
    // The still picture with its room round it (PET_STILL_BOX).
    const n = Math.round(PET_STILL_BOX.size * PET_PART_SCALE),
      pad = -PET_STILL_BOX.x;
    const out: {
      id: string;
      parts: number;
      differ: number;
      drawn: number;
      inside: number;
      best: { dx: number; dy: number; share: number };
    }[] = [];
    for (const skin of PET_SKINS)
      for (const view of VIEWS) {
        const flat: HTMLCanvasElement = await paintPet(skin, view);
        const parts = (await paintPetParts(skin))[view].filter(
          (part: { layer: string }) => !isKept(part.layer),
        );
        const c = document.createElement("canvas");
        c.width = c.height = n;
        const g = c.getContext("2d")!;
        for (const p of parts)
          g.drawImage(
            p.image,
            Math.round((p.x + pad) * PET_PART_SCALE),
            Math.round((p.y + pad) * PET_PART_SCALE),
          );
        const a = flat.getContext("2d")!.getImageData(0, 0, n, n).data,
          b = g.getImageData(0, 0, n, n).data;
        // Compared as they show: each colour weighed by its opacity (a
        // nearly clear pixel's own colour is noise). `dx`, `dy` shift the
        // parts' picture, to tell a misplaced picture from edges drawn
        // differently; `inside` counts only where both are opaque.
        const count = (dx: number, dy: number) => {
          let differ = 0,
            inside = 0,
            drawn = 0;
          for (let y = 0; y < n; y++)
            for (let x = 0; x < n; x++) {
              const i = (y * n + x) * 4,
                x2 = x + dx,
                y2 = y + dy,
                j = (y2 * n + x2) * 4,
                out = x2 < 0 || y2 < 0 || x2 >= n || y2 >= n;
              const ba = out ? 0 : b[j + 3];
              if (a[i + 3] || ba) drawn++;
              const pa = a[i + 3] / 255,
                pb = ba / 255;
              const off =
                Math.abs(a[i + 3] - ba) > 24 ||
                [0, 1, 2].some(
                  (k) =>
                    Math.abs(a[i + k] * pa - (out ? 0 : b[j + k]) * pb) > 24,
                );
              if (off) {
                differ++;
                if (a[i + 3] === 255 && ba === 255) inside++;
              }
            }
          return { differ, inside, drawn };
        };
        const here = count(0, 0);
        let best = { dx: 0, dy: 0, share: here.differ / here.drawn };
        if (best.share >= 0.01)
          for (const [dx, dy] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ]) {
            const c = count(dx, dy);
            if (c.differ / c.drawn < best.share)
              best = { dx, dy, share: c.differ / c.drawn };
          }
        out.push({
          id: `${skin.id} ${view}`,
          parts: parts.length,
          differ: here.differ,
          drawn: here.drawn,
          inside: here.inside,
          best,
        });
      }
    return out;
  }, MODULES);
  expect(result.length).toBeGreaterThanOrEqual(63 * 3);
  // Several parts each (a pet that is one part can't move): from behind,
  // at least its body, two feet and two arms or legs and its sprout or tail.
  expect(result.filter((r) => r.parts < 6).map((r) => r.id)).toEqual([]);
  // Where parts overlap, their edges blend a hair differently; a part out
  // of place would differ over far more. (Every skin that differs, with
  // how much, so one run shows them all.)
  expect(
    result
      .filter((r) => r.differ / r.drawn >= 0.01)
      .map(
        (r) =>
          `${r.id} ${((100 * r.differ) / r.drawn).toFixed(1)}% (inside ${((100 * r.inside) / r.drawn).toFixed(1)}%; shifted ${r.best.dx},${r.best.dy}: ${(100 * r.best.share).toFixed(1)}%)`,
      ),
  ).toEqual([]);
});

test("in motion, every part stays on its joint", async ({ page }, info) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const report = await page.evaluate(async (m) => {
    const { paintPetParts } = await import(m.paint);
    const VIEWS = ["front", "front3q", "side", "back3q", "back"];
    const { PetAnimator, partsInOrder } = await import(m.rig);
    const { PET_SKIN_BY_ID } = await import(m.pets);
    const skins = [
      "pet-sproutling-classic",
      "pet-sproutling-honeybee",
      "pet-quillpup-classic",
      "pet-quillpup-inferno",
      "pet-shellkin-classic",
      "pet-shellkin-bubblewizard",
    ]
      .map((id) => PET_SKIN_BY_ID[id])
      .filter(Boolean);
    // Rows: standing, two frames of a walk, a cheer, a wave, a giggle, a
    // dance and a turn.
    const SHOTS: [string, (a: any, t: number) => void][] = [
      ["rest", () => {}],
      [
        "walk 1",
        (a, t) =>
          a.step({
            dt: 0.016,
            t,
            speed: 3,
            flip: false,
            airborne: false,
            trick: null,
            trickP: 0,
          }),
      ],
      [
        "walk 2",
        (a, t) =>
          a.step({
            dt: 0.016,
            t,
            speed: 3,
            flip: false,
            airborne: false,
            trick: null,
            trickP: 0,
          }),
      ],
      [
        "cheer",
        (a, t) =>
          a.step({
            dt: 0.016,
            t,
            speed: 0,
            flip: false,
            airborne: true,
            trick: "cheer",
            trickP: 0.5,
          }),
      ],
      [
        "wave",
        (a, t) =>
          a.step({
            dt: 0.016,
            t,
            speed: 0,
            flip: false,
            airborne: false,
            trick: "hop",
            trickP: 0.45,
          }),
      ],
      [
        "giggle",
        (a, t) =>
          a.step({
            dt: 0.016,
            t,
            speed: 0,
            flip: false,
            airborne: false,
            trick: "giggle",
            trickP: 0.5,
          }),
      ],
      [
        "dance",
        (a, t) =>
          a.step({
            dt: 0.016,
            t,
            speed: 0,
            flip: false,
            airborne: false,
            trick: "dance",
            trickP: 0.5,
          }),
      ],
      [
        "turn",
        (a, t) =>
          a.step({
            dt: 0.016,
            t,
            speed: 0,
            flip: true,
            airborne: false,
            trick: null,
            trickP: 0,
          }),
      ],
      [
        "stretch",
        (a: any, t: number) => {
          if (t < 0.42) a.fidgetNow("stretch");
          a.step({
            dt: 0.016,
            t,
            speed: 0,
            flip: false,
            airborne: false,
            trick: null,
            trickP: 0,
          });
        },
      ],
      [
        "peek / look",
        (a: any, t: number) => {
          if (t < 0.42)
            a.fidgetNow(a.skin.species === "shellkin" ? "peek" : "look");
          a.step({
            dt: 0.016,
            t,
            speed: 0,
            flip: false,
            airborne: false,
            trick: null,
            trickP: 0,
          });
        },
      ],
    ];
    const cell = 130;
    const rows = skins.flatMap((skin) => VIEWS.map((view) => ({ skin, view })));
    const c = document.createElement("canvas");
    c.width = cell * SHOTS.length + 100;
    c.height = cell * rows.length + 30;
    const g = c.getContext("2d")!;
    g.fillStyle = "#cfe8c6";
    g.fillRect(0, 0, c.width, c.height);
    g.font = "600 13px sans-serif";
    g.fillStyle = "#123";
    SHOTS.forEach(([name], i) => g.fillText(name, 100 + i * cell + 10, 18));
    let worst = 0;
    for (const [row, { skin, view }] of rows.entries()) {
      const parts = (await paintPetParts(skin))[view];
      g.fillStyle = "#123";
      g.fillText(skin.name || skin.species, 4, 30 + row * cell + cell / 2);
      g.fillText(view, 4, 46 + row * cell + cell / 2);
      for (const [col, [, move]] of SHOTS.entries()) {
        const a = new PetAnimator(skin, 7);
        a.reset(false, view);
        // Some frames in: springs and eases under way.
        for (let f = 0; f < (col === 2 ? 14 : 30); f++)
          move(a, f * 0.016 + 0.4);
        const mats = a.matrices();
        g.save();
        g.translate(100 + col * cell + cell / 2, 30 + row * cell + cell * 0.92);
        g.scale(a.face * 1.2, 1.2);
        g.translate(-50, -92);
        for (const p of partsInOrder(parts, a)) {
          const t = mats[p.layer];
          g.save();
          if (t) g.transform(t[0], t[1], t[2], t[3], t[4], t[5]);
          g.drawImage(p.image, p.x, p.y, p.w, p.h);
          g.restore();
          // How far a part's joint drifts from where it rests (art units):
          // a part flying off its body would drift far.
          if (t) {
            const sk = a.skeleton[p.layer];
            if (sk) {
              const [px, py] = sk.pivot;
              const x = t[0] * px + t[2] * py + t[4],
                y = t[1] * px + t[3] * py + t[5];
              worst = Math.max(worst, Math.hypot(x - px, y - py));
            }
          }
        }
        g.restore();
      }
    }
    return { worst, rows: rows.length, png: c.toDataURL("image/png") };
  }, MODULES);
  expect(report.rows).toBe(30);
  // A joint moves a few units with its parent (a bob, a nod, a head
  // reaching out of its shell), never off the pet (100 units across).
  expect(report.worst).toBeLessThan(12);
  // The sheet itself (the page behind it is still starting up).
  const body = Buffer.from(report.png.split(",")[1], "base64");
  await info.attach("pet-rig-poses", { body, contentType: "image/png" });
  if (process.env.VISUAL_SHOTS) {
    const { mkdirSync, writeFileSync } = await import("node:fs");
    mkdirSync(process.env.VISUAL_SHOTS, { recursive: true });
    writeFileSync(`${process.env.VISUAL_SHOTS}/pet-rig-poses.png`, body);
  }
});

// A spin turns the pet round like a fighter on a turntable (owner, 4 Dec:
// "xoay vòng ... ko giống tờ giấy xoay qua xoay lại"): through its face,
// its left, its back and its right and the three-quarters between (owner,
// 4 Dec: "vẽ thêm góc 3/4"), each drawing shown whole (pet-rig.ts,
// spinTurn), never flattening to a line and flipping like a card. A sheet
// of the turn to look over (VISUAL_SHOTS).
test("a spin turns round through its sides, never flat as a card", async ({
  page,
}, info) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const report = await page.evaluate(async (m) => {
    const { paintPetParts } = await import(m.paint);
    const { PetAnimator, partsInOrder, trickPose, PET_TRICK_SECONDS } =
      await import(m.rig);
    const { PET_SKIN_BY_ID } = await import(m.pets);
    const skins = [
      "pet-sproutling-classic",
      "pet-sproutling-honeybee",
      "pet-quillpup-classic",
      "pet-quillpup-cometking",
      "pet-shellkin-classic",
      "pet-shellkin-captain",
    ].map((id) => PET_SKIN_BY_ID[id]);
    const FRAMES = 18,
      cell = 110,
      len = PET_TRICK_SECONDS.spin;
    const c = document.createElement("canvas");
    c.width = cell * FRAMES + 100;
    c.height = cell * skins.length + 10;
    const g = c.getContext("2d")!;
    g.fillStyle = "#cfe8c6";
    g.fillRect(0, 0, c.width, c.height);
    // One frame alone, to measure how wide it is drawn.
    const one = document.createElement("canvas");
    one.width = one.height = 200;
    const o = one.getContext("2d", { willReadFrequently: true })!;
    const width = () => {
      const d = o.getImageData(0, 0, 200, 200).data;
      let x0 = 200,
        x1 = -1;
      for (let y = 0; y < 200; y++)
        for (let x = 0; x < 200; x++)
          if (d[(y * 200 + x) * 4 + 3] > 40) {
            x0 = Math.min(x0, x);
            x1 = Math.max(x1, x);
          }
      return x1 - x0 + 1;
    };
    const out: any[] = [];
    for (const [row, skin] of skins.entries()) {
      const parts = await paintPetParts(skin);
      const a = new PetAnimator(skin, 3);
      a.reset(false, "front");
      const draw = (
        to: CanvasRenderingContext2D,
        x: number,
        y: number,
        q: number,
      ) => {
        const pose =
          q >= 0 ? trickPose("spin", q, 0) : { lift: 0, sx: 1, sy: 1 };
        const mats = a.matrices();
        to.save();
        to.translate(x, y - pose.lift);
        to.scale(a.face * pose.sx, pose.sy);
        to.translate(-50, -92);
        for (const p of partsInOrder(parts[a.view], a)) {
          const t = mats[p.layer];
          to.save();
          if (t) to.transform(t[0], t[1], t[2], t[3], t[4], t[5]);
          to.drawImage(p.image, p.x, p.y, p.w, p.h);
          to.restore();
        }
        to.restore();
      };
      // Its width at rest, from the front and the side.
      const rest: Record<string, number> = {};
      for (const view of ["front", "side"]) {
        a.reset(false, view);
        a.step({
          dt: 0.016,
          t: 0,
          speed: 0,
          flip: false,
          airborne: false,
          trick: null,
          trickP: 0,
          view,
        });
        o.clearRect(0, 0, 200, 200);
        draw(o, 100, 150, -1);
        rest[view] = width();
      }
      a.reset(false, "front");
      const seen: string[] = [];
      let narrowest = Infinity;
      const steps = Math.round(len / 0.01);
      for (let i = 0; i <= steps; i++) {
        const q = i / steps;
        a.step({
          dt: 0.01,
          t: i * 0.01,
          speed: 0,
          flip: false,
          airborne: true,
          trick: "spin",
          trickP: q,
          view: "front",
        });
        const key = `${a.view}${a.view === "front" || a.view === "back" ? "" : a.face > 0 ? ":left" : ":right"}`;
        if (seen[seen.length - 1] !== key) seen.push(key);
        o.clearRect(0, 0, 200, 200);
        draw(o, 100, 150, q);
        narrowest = Math.min(narrowest, width());
        const col = Math.round(q * (FRAMES - 1));
        if (Math.abs(q * (FRAMES - 1) - col) < (0.5 / steps) * (FRAMES - 1))
          draw(g, 100 + col * cell + cell / 2, row * cell + cell * 0.85, q);
      }
      g.fillStyle = "#123";
      g.font = "600 12px sans-serif";
      g.fillText(skin.name || skin.species, 4, row * cell + cell / 2);
      out.push({
        id: skin.id,
        seen,
        ratio: narrowest / Math.min(rest.front, rest.side),
      });
    }
    return { out, png: c.toDataURL("image/png") };
  }, MODULES);
  const body = Buffer.from(report.png.split(",")[1], "base64");
  await info.attach("pet-spin", { body, contentType: "image/png" });
  if (process.env.VISUAL_SHOTS) {
    const { mkdirSync, writeFileSync } = await import("node:fs");
    mkdirSync(process.env.VISUAL_SHOTS, { recursive: true });
    writeFileSync(`${process.env.VISUAL_SHOTS}/pet-spin.png`, body);
  }
  for (const r of report.out) {
    // Round once through its eight drawings, back to its face.
    expect(r.seen, r.id).toEqual([
      "front",
      "front3q:left",
      "side:left",
      "back3q:left",
      "back",
      "back3q:right",
      "side:right",
      "front3q:right",
      "front",
    ]);
    // Never thinner than most of its narrower side: a card's edge is a line.
    expect(r.ratio, r.id).toBeGreaterThan(0.75);
  }
});
