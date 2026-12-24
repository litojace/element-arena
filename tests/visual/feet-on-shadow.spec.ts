import { expect, test, type Page } from "@playwright/test";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import { footprint, groundDrop } from "../../apps/client/src/ground";
import { bodyOnly } from "./body-only";
import { openLobby, openWardrobe, snap } from "./helpers";

/**
 * Every champion's feet stand in the middle of its shadow, and the shadow
 * stays still (owner, 6 Dec: "phải chắc chắn rằng chân của tướng đứng ngay
 * giữa phần shadow đậm"; then "lấy bóng của MỜI làm chuẩn", and in the Shop
 * the rings, Voltkit the measure). A stage keeps one floor line for every
 * champion, and the champion is raised or lowered onto it
 * (fighter-art.ts stageLift):
 * - the Lobby: every shadow (yours, the INVITE's spot) on one line, and the
 *   lowest point of the live rig at rest (feet, tentacle tips, talons, a
 *   floater's tip at the bottom of its bob) on that line;
 * - the Shop's stage (the Wardrobe): that lowest point on the centre of the
 *   stage light's rings.
 * A new champion that fails prints the `groundDrop` to set in ground.ts.
 *
 * The rig is found by photographing its canvas alone, on a flat colour, its
 * body only: a skin's ring on the floor would pass for its feet.
 */
/** How far (art units) the lowest point may sit from the centre line: idle
 * wiggles (Shadopus's tentacles) move it by about this much. The Lobby's
 * dark core is about 8.7 units tall each side of the line. */
const SLACK = 2;

/** Shown alone on a flat key colour: the rig's canvas and nothing else,
 * so nothing that moves behind it (the den, a glide still running on a
 * slow renderer) can pass for its feet. */
const KEY = [255, 0, 255] as const;
const alone = (
  canvas: string,
) => `html, body { background: rgb(${KEY.join(",")}) !important; }
  body * { visibility: hidden !important; animation: none !important; }
  ${canvas} { visibility: visible !important; }`;

async function lowestRow(page: Page, shot: Buffer) {
  return page.evaluate(
    async ([src, key]) => {
      const im = new Image();
      im.src = src;
      await im.decode();
      const c = document.createElement("canvas");
      c.width = im.naturalWidth;
      c.height = im.naturalHeight;
      const g = c.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      for (let row = c.height - 1; row >= 0; row--) {
        let n = 0;
        for (let col = 0; col < c.width; col++) {
          const i = (row * c.width + col) * 4;
          const diff =
            Math.abs(d[i] - key[0]) +
            Math.abs(d[i + 1] - key[1]) +
            Math.abs(d[i + 2] - key[2]);
          // Not the key colour, nor the rig's own floor shadow over it
          // (the Shop's canvas draws one: dark blue at .4, which leaves the
          // key's green at about nothing and its red and blue high).
          const shade = d[i + 1] < 14 && d[i] > 140 && d[i + 2] > 150;
          if (diff > 60 && !shade) n++;
        }
        if (n >= 4) return row;
      }
      return -1;
    },
    [`data:image/png;base64,${shot.toString("base64")}`, [...KEY]] as const,
  );
}

/** The rig's lowest point against the stage's line, in art units (+ is
 * below the line). */
async function feetOffset(
  page: Page,
  canvas: string,
  line: number,
  unit: number,
  box: { x: number; w: number },
  dump: string,
) {
  // From 40 units above the line to 20 below: the feet, not the head.
  const top = Math.round(line - 40 * unit);
  const vw = page.viewportSize()!.width;
  const x = Math.max(0, Math.round(box.x));
  const clip = {
    x,
    y: top,
    width: Math.min(vw, Math.round(box.x + box.w)) - x,
    height: Math.round(60 * unit),
  };
  const tag = await page.addStyleTag({ content: alone(canvas) });
  const shot = await page.screenshot({ clip, animations: "disabled" });
  await tag.evaluate((t) => t.remove());
  if (process.env.FEET_DUMP) {
    const { writeFileSync } = await import("node:fs");
    writeFileSync(`${process.env.FEET_DUMP}/${dump}.png`, shot);
  }
  const row = await lowestRow(page, shot);
  expect.soft(row, `${dump}: the rig is drawn`).toBeGreaterThan(0);
  return (top + row + 0.5 - line) / unit;
}

function judge(
  where: string,
  seen: Map<string, number>,
  problems: string[],
  id: string,
  off: number,
  unit = 1,
) {
  seen.set(id, off);
  // A small phone's seat draws an art unit in under a pixel: allow two
  // pixels as well.
  if (Math.abs(off) > Math.max(SLACK, 2 / unit))
    problems.push(
      `${where} ${id}: lowest point ${off.toFixed(1)} units ${off > 0 ? "below" : "above"} the floor line; set groundDrop to about ${(groundDrop(id as never) + off).toFixed(1)} in ground.ts`,
    );
}

test("in the Lobby every shadow lies on the INVITE's line, and every champion's feet on it", async ({
  browser,
}, info) => {
  test.setTimeout(240_000);
  const context = await browser.newContext({
    viewport: {
      width: Number(process.env.FEET_W ?? 1440),
      height: Number(process.env.FEET_H ?? 900),
    },
  });
  try {
    const page = await context.newPage();
    await bodyOnly(page);
    // At rest: the rig holds one pose (Settings → Reduce motion).
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openLobby(page);
    const art = page.locator("#lobby-fighter-art");
    await expect(art).toHaveClass(/is-ready/, { timeout: 30_000 });
    const seen = new Map<string, number>();
    const lines: number[] = [];
    const shifts = new Map<string, number>();
    const problems: string[] = [];
    for (let i = 0; i < FIGHTER_IDS.length; i++) {
      const id = (await art.getAttribute("data-preview-champion"))!;
      await expect(art).toHaveClass(/is-ready/, { timeout: 30_000 });
      // Its art for this champion, and a frame drawn.
      await expect(art.locator(`svg[data-fighter="${id}"]`)).toHaveCount(1);
      await page.waitForTimeout(500);
      const g = await page.evaluate(() => {
        const r = (s: string) =>
          document.querySelector(s)!.getBoundingClientRect();
        const mid = (s: string) => {
          const b = r(s);
          return b.y + b.height / 2;
        };
        const shadow = r("#lobby-fighter-art .fighter-shadow"),
          box = r("#lobby-fighter-art");
        return {
          floorY: mid("#lobby-fighter > .lobby-floor"),
          inviteY: mid("#lobby-invite .lobby-podium"),
          shadowY: shadow.y + shadow.height / 2,
          shadowRx: shadow.width / 2,
          x: box.x,
          w: box.width,
        };
      });
      const unit = g.shadowRx / footprint(id as never);
      lines.push(g.floorY);
      shifts.set(id, g.floorY - g.inviteY);
      // One line: the fighter's shadow is the INVITE's, and its art's own
      // soft shadow lies on it too.
      expect
        .soft(Math.abs(g.floorY - g.inviteY), `${id}: floor and INVITE`)
        .toBeLessThan(1);
      expect
        .soft(Math.abs(g.floorY - g.shadowY), `${id}: floor and its shadow`)
        .toBeLessThan(1.5);
      judge(
        "Lobby",
        seen,
        problems,
        id,
        await feetOffset(
          page,
          "#lobby-fighter-art > canvas",
          g.floorY,
          unit,
          g,
          `lobby-${id}`,
        ),
      );
      await page.click('[data-lobby-step="1"]');
    }
    expect([...seen.keys()].sort()).toEqual([...FIGHTER_IDS].sort());
    // Feet against the line (art units), and the shadow against the
    // INVITE's (px): the numbers to report.
    console.log(
      [...seen]
        .map(
          ([id, v]) =>
            `lobby ${id} feet ${v.toFixed(2)} shadow-vs-invite ${shifts.get(id)!.toFixed(1)}px`,
        )
        .join("\n"),
    );
    // The floor never moves with the champion.
    expect(Math.max(...lines) - Math.min(...lines)).toBeLessThan(1);
    expect(problems).toEqual([]);
    await snap(page, info, "feet-on-shadow-last");
  } finally {
    await context.close();
  }
});

test("on the Shop's stage every champion's feet stand on the rings' centre", async ({
  browser,
}) => {
  test.setTimeout(300_000);
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  try {
    const page = await context.newPage();
    await bodyOnly(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openLobby(page);
    await openWardrobe(page);
    const live = page.locator(".fit-live");
    const seen = new Map<string, number>();
    const rings: number[] = [];
    const problems: string[] = [];
    for (const id of FIGHTER_IDS) {
      await page.click(`[data-fit-fighter="${id}"]`);
      await expect(live).toHaveAttribute("data-preview-champion", id);
      await expect(live).toHaveClass(/is-ready/, { timeout: 30_000 });
      await page.waitForTimeout(500);
      const g = await page.evaluate(() => {
        const ring = document
          .querySelector(".fit-live .stage-light-ring")!
          .getBoundingClientRect();
        const box = document
          .querySelector(".fit-live")!
          .getBoundingClientRect();
        return {
          ringY: ring.y + ring.height / 2,
          ringRx: ring.width / 2,
          x: box.x,
          w: box.width,
        };
      });
      // The ring is 78 art units across its half width (stage-light.ts).
      const unit = g.ringRx / 78;
      rings.push(g.ringY);
      judge(
        "Shop",
        seen,
        problems,
        id,
        await feetOffset(
          page,
          ".fit-live > canvas",
          g.ringY,
          unit,
          g,
          `shop-${id}`,
        ),
      );
    }
    console.log(
      [...seen].map(([id, v]) => `shop ${id} ${v.toFixed(2)}`).join("\n"),
    );
    // The rings never move with the champion.
    expect(Math.max(...rings) - Math.min(...rings)).toBeLessThan(1);
    expect(problems).toEqual([]);
  } finally {
    await context.close();
  }
});

/** A full room, tall and flying friends in it (owner, 7 Dec: in a room of
 * four, Bo sank below the others' line). */
const ME = "11111111-1111-4111-8111-111111111111";
const ROOM = [
  {
    id: "22222222-2222-4222-8222-222222222222",
    name: "Juno",
    character: "halcyra",
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    name: "Mika",
    character: "glacelle",
  },
  {
    id: "44444444-4444-4444-8444-444444444444",
    name: "Bo",
    character: "shadopus",
  },
];
for (const [w, h] of [
  [1440, 900],
  [667, 375],
] as const)
  test(`in a room of four at ${w}x${h} every seat's shadow lies on one line, every champion's feet on its own`, async ({
    browser,
  }) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: w, height: h },
      isMobile: w < 1000,
      hasTouch: w < 1000,
    });
    try {
      const page = await context.newPage();
      await bodyOnly(page);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await openLobby(page);
      await page.evaluate(
        ([me, friends]) =>
          (window as any).__sock.fire("party", {
            code: "PARTY4",
            leader: me,
            members: [
              { id: me, name: "tester", character: "wombolder" },
              ...friends,
            ],
          }),
        [ME, ROOM] as const,
      );
      const seats = [
        {
          art: "#lobby-fighter-art",
          floor: "#lobby-fighter > .lobby-floor",
        },
        ...ROOM.map((_, i) => ({
          art: `#lobby-slot-${i} .lobby-member-art`,
          floor: `#lobby-slot-${i} .lobby-podium`,
        })),
      ];
      for (const s of seats)
        await expect(page.locator(s.art)).toHaveClass(/is-ready/, {
          timeout: 40_000,
        });
      await page.waitForTimeout(800);
      const lines: number[] = [];
      const problems: string[] = [];
      const seen = new Map<string, number>();
      for (const s of seats) {
        const g = await page.evaluate(
          ([art, floor]) => {
            const f = document.querySelector(floor)!.getBoundingClientRect();
            const a = document.querySelector<HTMLElement>(art)!;
            const shadow = a
              .querySelector(".fighter-shadow")!
              .getBoundingClientRect();
            const box = a.getBoundingClientRect();
            return {
              id: a.dataset.previewChampion!,
              floorY: f.y + f.height / 2,
              shadowY: shadow.y + shadow.height / 2,
              shadowRx: shadow.width / 2,
              x: box.x - box.width * 0.1,
              w: box.width * 1.2,
            };
          },
          [s.art, s.floor] as const,
        );
        lines.push(g.floorY);
        expect
          .soft(
            Math.abs(g.floorY - g.shadowY),
            `${g.id}: its shadow on its seat's`,
          )
          .toBeLessThan(1.5);
        const unit = g.shadowRx / footprint(g.id as never);
        judge(
          `Room ${w}`,
          seen,
          problems,
          g.id,
          await feetOffset(
            page,
            `${s.art} > canvas`,
            g.floorY,
            unit,
            g,
            `room-${w}-${g.id}`,
          ),
          unit,
        );
      }
      console.log(
        [...seen].map(([id, v]) => `room${w} ${id} ${v.toFixed(2)}`).join("\n"),
      );
      expect(new Set(seen.keys()).size).toBe(4);
      // Every seat's shadow on one line (the names and pets stand on it too).
      expect(Math.max(...lines) - Math.min(...lines)).toBeLessThanOrEqual(1);
      expect(problems).toEqual([]);
    } finally {
      await context.close();
    }
  });
