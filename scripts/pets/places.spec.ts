import { expect, test, type Browser, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PET_SKIN_BY_ID, PETS } from "../../packages/shared/src/pets";
import {
  exposeBattleGame,
  openHub,
  openLobby,
  openPlaza,
  openPlayPanel,
  pushUntilBattle,
  settle,
  startPractice,
} from "../../tests/visual/helpers";
import { shopServer, type ShopServer } from "../../tests/visual/shop-server";

/*
 * Top-rarity pet skins in the four places a player sees a pet, frame by
 * frame (design review, not a check): the Lobby (beside the fighter), the
 * Plaza (following you as you walk), a fight (following its champion as it
 * runs) and the Shop's Pets stage. Each place copies its spec's setup:
 * lobby-pet, plaza-pets, pet-battle and pets (tests/visual/).
 *
 * For each skin and place: 8 zoomed crops round the pet over about 2.4 s
 * (<place>/<skin>-f<N>.png) and one full screen (<place>/<skin>-full.png).
 */
const OUT =
  process.env.PETS_OUT ?? join(process.cwd(), "test-results/pets-places/out");
const SKINS = process.env.PETS_SKINS
  ? process.env.PETS_SKINS.split(",")
  : [
      "pet-sproutling-worldseed",
      "pet-sproutling-aurora",
      "pet-sproutling-festival",
      "pet-quillpup-cometking",
      "pet-quillpup-voidhowler",
      "pet-quillpup-paladin",
      "pet-shellkin-nebula",
      "pet-shellkin-leviathan",
      "pet-shellkin-fortress",
    ];
const VIEW = { width: 844, height: 390 };
// 8 frames over about 2.4 s; PETS_FRAMES and PETS_GAP (ms) for a denser
// strip (a motion check: 40 at 100 is 4 s at 10 fps).
const FRAMES = Number(process.env.PETS_FRAMES) || 8;
const GAP = Number(process.env.PETS_GAP) || 300;
/** PETS_CAST=new (classic): the pets in the 2.0 drawing (harness/pet-redesign.ts). */
const CAST = process.env.PETS_CAST;
/** PETS_BATTLE_WAIT=1: in a fight the champion stands, its pet waiting by it. */
const BATTLE_WAIT = process.env.PETS_BATTLE_WAIT === "1";
/**
 * PETS_BATTLE_WAYS=1: in a fight the champion runs straight, up the court for
 * the first frame (its pet from behind), then down it for the second (its face).
 */
const BATTLE_WAYS = process.env.PETS_BATTLE_WAYS === "1";
/**
 * PETS_TAP_AT="3,30": in the Lobby, tap the fighter before those frames
 * (its pet hops, then cheers; the champion plays its move); in the Plaza,
 * its pet plays PETS_TRICK then (a hop, unless one is named: curl, tuck); in
 * a fight its power goes off (a Quillpup curls up, a Shellkin tucks in).
 */
const TAP_AT = new Set(
  (process.env.PETS_TAP_AT ?? "").split(",").filter(Boolean).map(Number),
);
const TRICK = process.env.PETS_TRICK ?? "hop";

type Clip = { x: number; y: number; width: number; height: number };

/** A square clip of `side` CSS px round (cx, cy), kept on the screen. */
function clipAround(cx: number, cy: number, side: number): Clip {
  const s = Math.min(Math.round(side), VIEW.height);
  const x = Math.max(0, Math.min(VIEW.width - s, Math.round(cx - s / 2)));
  const y = Math.max(0, Math.min(VIEW.height - s, Math.round(cy - s / 2)));
  return { x, y, width: s, height: s };
}

function dir(place: string) {
  const d = join(OUT, place);
  mkdirSync(d, { recursive: true });
  return d;
}

function meta() {
  mkdirSync(OUT, { recursive: true });
  writeFileSync(
    join(OUT, "skins.json"),
    JSON.stringify(
      SKINS.map((id) => ({
        id,
        name: PET_SKIN_BY_ID[id]?.name,
        rarity: PET_SKIN_BY_ID[id]?.rarity,
        trail: !!PET_SKIN_BY_ID[id]?.trail,
        shimmer: !!PET_SKIN_BY_ID[id]?.shimmer,
        glow: PET_SKIN_BY_ID[id]?.glow,
        effect: PET_SKIN_BY_ID[id]?.effect,
      })),
      null,
      2,
    ),
  );
}

async function phone(browser: Browser) {
  const context = await browser.newContext({
    viewport: VIEW,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  if (CAST)
    await context.addInitScript((cast) => {
      (window as { __petCast?: string }).__petCast = cast;
    }, CAST);
  return { context, page: await context.newPage() };
}

/** 8 frames, each clipped where `where()` says the pet is now. */
async function frames(
  page: Page,
  place: string,
  skin: string,
  where: () => Promise<Clip>,
  before?: (i: number) => Promise<void>,
) {
  const d = dir(place);
  for (let i = 0; i < FRAMES; i++) {
    await before?.(i);
    const clip = await where();
    await page.screenshot({ path: join(d, `${skin}-f${i}.png`), clip });
    if (i < FRAMES - 1) await page.waitForTimeout(GAP);
  }
}

const full = (page: Page, place: string, skin: string) =>
  page.screenshot({ path: join(dir(place), `${skin}-full.png`) });

test.beforeAll(meta);

// ---- the Lobby (lobby-pet.spec.ts) ----
const taking = (skin: string): ShopServer => {
  const species = skin.split("-")[1];
  return {
    pets: {
      pets: { [species]: { adopted: true, trialUsed: true, powerUntil: null } },
      skins: [skin],
      active: species,
      wearing: { [species]: skin },
    },
  };
};

/** The Lobby pet's inked box (its canvas's solid pixels), in page px. */
const lobbyInk = (page: Page) =>
  page.evaluate(() => {
    const c = document.querySelector<HTMLCanvasElement>(
      "#lobby-fighter > .lobby-pet",
    )!;
    const copy = document.createElement("canvas");
    copy.width = c.width;
    copy.height = c.height;
    const g = copy.getContext("2d", { willReadFrequently: true })!;
    g.drawImage(c, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width,
      y0 = c.height,
      x1 = -1,
      y1 = -1;
    for (let y = 0; y < c.height; y++)
      for (let x = 0; x < c.width; x++) {
        if (d[(y * c.width + x) * 4 + 3] < 140) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    const r = c.getBoundingClientRect(),
      k = r.width / c.width;
    return {
      l: r.left + x0 * k,
      t: r.top + y0 * k,
      r: r.left + (x1 + 1) * k,
      b: r.top + (y1 + 1) * k,
    };
  });

for (const skin of SKINS)
  test(`lobby ${skin}`, async ({ browser }) => {
    const { context, page } = await phone(browser);
    try {
      await shopServer(page, taking(skin));
      await openLobby(page);
      await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, {
        timeout: 30_000,
      });
      const pet = page.locator(".lobby-pet");
      await expect(pet).toHaveAttribute("data-pet", skin);
      await expect(pet).toHaveClass(/is-rigged/, { timeout: 20_000 });
      await settle(page);
      await page.waitForTimeout(800);
      // One box for all 8 frames (the pet stands in one spot): its motion
      // shows against a still frame.
      const ink = await lobbyInk(page);
      const side = 3 * Math.max(ink.r - ink.l, ink.b - ink.t);
      const clip = clipAround((ink.l + ink.r) / 2, (ink.t + ink.b) / 2, side);
      await full(page, "lobby", skin);
      await frames(
        page,
        "lobby",
        skin,
        async () => clip,
        async (i) => {
          if (TAP_AT.has(i))
            await page.evaluate(() =>
              document.getElementById("lobby-fighter-tap")?.click(),
            );
        },
      );
    } finally {
      await context.close();
    }
  });

// ---- arriving in the Lobby: from the moment its parts take over (when a
// Mythical's entrance begins: pets/mythic-entrance.ts), at small phones'
// sizes. The Lobby is still starting then, so the page itself copies the
// pet's canvas every 150 ms from that moment; each copy is then laid over
// the Lobby (its live canvas hidden) where the canvas stands. ----
const ARRIVE_GAP = 150;
for (const [w, h] of [
  [667, 375],
  [844, 390],
] as const)
  for (const skin of SKINS)
    test(`arrive ${w} ${skin}`, async ({ browser }) => {
      const context = await browser.newContext({
        viewport: { width: w, height: h },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      });
      const page = await context.newPage();
      await page.addInitScript(
        ({ n, gap }) => {
          const win = window as unknown as {
            __arrive: { t: number; url: string }[];
          };
          win.__arrive = [];
          let t0 = -1;
          const watch = new MutationObserver(() => {
            const c = document.querySelector<HTMLCanvasElement>(
              "#lobby-fighter > .lobby-pet.is-rigged",
            );
            if (!c || t0 >= 0) return;
            t0 = performance.now();
            watch.disconnect();
            const grab = () => {
              win.__arrive.push({
                t: Math.round(performance.now() - t0),
                url: c.toDataURL(),
              });
              if (win.__arrive.length < n) setTimeout(grab, gap);
            };
            requestAnimationFrame(grab);
          });
          watch.observe(document, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: ["class"],
          });
        },
        { n: FRAMES, gap: ARRIVE_GAP },
      );
      try {
        await shopServer(page, taking(skin));
        await openLobby(page);
        await expect
          .poll(() => page.evaluate(() => (window as any).__arrive.length), {
            timeout: 30_000,
          })
          .toBe(FRAMES);
        const canvas = page.locator("#lobby-fighter > .lobby-pet");
        const r = (await canvas.boundingBox())!;
        const side = Math.min(h, Math.max(r.width, r.height) * 1.5);
        const clip = {
          x: Math.max(0, Math.min(w - side, r.x + r.width / 2 - side / 2)),
          y: Math.max(0, Math.min(h - side, r.y + r.height / 2 - side / 2)),
          width: side,
          height: side,
        };
        await canvas.evaluate(
          (c) => ((c as HTMLElement).style.visibility = "hidden"),
        );
        const bg = (await page.screenshot({ clip })).toString("base64");
        const frames = await page.evaluate(
          async ({ bg, clip, r }) => {
            const load = (src: string) =>
              new Promise<HTMLImageElement>((ok) => {
                const im = new Image();
                im.onload = () => ok(im);
                im.src = src;
              });
            const back = await load(`data:image/png;base64,${bg}`);
            const k = back.width / clip.width;
            const out: { t: number; url: string }[] = [];
            for (const f of (window as any).__arrive) {
              const c = document.createElement("canvas");
              c.width = back.width;
              c.height = back.height;
              const g = c.getContext("2d")!;
              g.drawImage(back, 0, 0);
              g.drawImage(
                await load(f.url),
                (r.x - clip.x) * k,
                (r.y - clip.y) * k,
                r.width * k,
                r.height * k,
              );
              out.push({ t: f.t, url: c.toDataURL("image/png") });
            }
            return out;
          },
          { bg, clip, r },
        );
        const d = dir(`arrive-${w}`);
        frames.forEach((f, i) =>
          writeFileSync(
            join(d, `${skin}-f${i}.png`),
            Buffer.from(f.url.split(",")[1]!, "base64"),
          ),
        );
        writeFileSync(
          join(d, `${skin}-times.json`),
          JSON.stringify(frames.map((f) => f.t)),
        );
      } finally {
        await context.close();
      }
    });

// ---- the Plaza (plaza-pets.spec.ts; walking by the keys, plaza-gait.spec.ts) ----
for (const skin of SKINS)
  test(`plaza ${skin}`, async ({ browser }) => {
    const { context, page } = await phone(browser);
    try {
      await openPlaza(page);
      const species = skin.split("-")[1];
      await page.evaluate(
        ([species, skin]) => {
          const w = window as any;
          w.__plazaPosition(1260, 1000);
          w.__plazaWorld.updateProfile("local", { pet: { species, skin } });
        },
        [species, skin],
      );
      await expect
        .poll(
          () =>
            page.evaluate(() => {
              const P = (window as any).__plaza.P;
              return P.pet?.ready && P.pet?.rigged ? P.pet.skin.id : null;
            }),
          { timeout: 20_000 },
        )
        .toBe(skin);
      await page.waitForTimeout(1200);
      // Where the pet is on screen, and a world px in page px.
      const at = () =>
        page.evaluate(() => {
          const p = (window as any).__plaza,
            pet = p.P.pet,
            a = p.worldClient(pet.x, pet.y - 16),
            b = p.worldClient(pet.x + 100, pet.y - 16);
          return { x: a.x, y: a.y, k: (b.x - a.x) / 100 };
        });
      // Walk: right for half the frames, then back left (a trail and its
      // trot show only while it moves).
      await page.keyboard.down("ArrowRight");
      await page.waitForTimeout(500);
      const d = dir("plaza");
      for (let i = 0; i < FRAMES; i++) {
        if (i === FRAMES / 2) {
          await page.keyboard.up("ArrowRight");
          await page.keyboard.down("ArrowLeft");
        }
        if (TAP_AT.has(i))
          await page.evaluate(
            (trick) => (window as any).__plaza.P.pet?.play(trick),
            TRICK,
          );
        const a = await at();
        // A pet stands about 40 world px; the box is about 3 times that.
        const clip = clipAround(a.x, a.y, 120 * a.k);
        await page.screenshot({ path: join(d, `${skin}-f${i}.png`), clip });
        if (i === FRAMES - 1) await full(page, "plaza", skin);
        else await page.waitForTimeout(GAP);
      }
      await page.keyboard.up("ArrowLeft");
    } finally {
      await context.close();
    }
  });

// ---- the Plaza, standing still at a chosen spot (PETS_PLAZA_STILL="x,y",
// world px: the grass, a light floor), the pet settled beside you ----
const STILL = process.env.PETS_PLAZA_STILL?.split(",").map(Number);
if (STILL)
  for (const skin of SKINS)
    test(`plaza-still ${skin}`, async ({ browser }) => {
      const { context, page } = await phone(browser);
      try {
        await openPlaza(page);
        const species = skin.split("-")[1];
        await page.evaluate(
          ([x, y, species, skin]) => {
            const w = window as any;
            w.__plazaPosition(x, y);
            w.__plazaWorld.updateProfile("local", { pet: { species, skin } });
          },
          [STILL[0], STILL[1], species, skin] as const,
        );
        await expect
          .poll(
            () =>
              page.evaluate(() => {
                const P = (window as any).__plaza.P;
                return P.pet?.ready && P.pet?.rigged ? P.pet.skin.id : null;
              }),
            { timeout: 20_000 },
          )
          .toBe(skin);
        // Let it walk up beside you and settle.
        await page.waitForTimeout(2500);
        const d = dir("plaza-still");
        for (let i = 0; i < FRAMES; i++) {
          const a = await page.evaluate(() => {
            const p = (window as any).__plaza,
              pet = p.P.pet,
              a = p.worldClient(pet.x, pet.y - 16),
              b = p.worldClient(pet.x + 100, pet.y - 16);
            return { x: a.x, y: a.y, k: (b.x - a.x) / 100 };
          });
          const clip = clipAround(a.x, a.y, 120 * a.k);
          await page.screenshot({ path: join(d, `${skin}-f${i}.png`), clip });
          if (i === FRAMES - 1) await full(page, "plaza-still", skin);
          else await page.waitForTimeout(GAP);
        }
      } finally {
        await context.close();
      }
    });

// ---- a fight (pet-battle.spec.ts) ----
async function practice(page: Page, skin: string) {
  await exposeBattleGame(page, "__petGame");
  await openHub(page);
  // Running, it has the court's middle; waiting, a bare floor (no screen
  // in front of it).
  await page.evaluate(
    (at) =>
      (window as any).__room("practice", {
        arena: "classic",
        pos: [...at, 1300, 260],
        character: "voltkit",
      }),
    BATTLE_WAIT ? [700, 500] : [900, 640],
  );
  await page.evaluate((skin) => {
    const me = (window as any).__snap.players.find((p: any) => p.id === "me");
    me.pet = { species: skin.split("-")[1], skin, power: false };
  }, skin);
  await openPlayPanel(page);
  await startPractice(page);
  await pushUntilBattle(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__snap.phase = "playing";
    w.__snap.remaining = 90;
    w.__push();
  });
  await page.waitForTimeout(600);
}

/** The battle pet's box on screen (its shown parts, world to page px). */
const battlePet = (page: Page) =>
  page.evaluate(() => {
    const w = window as any,
      scene = w.__petGame.scene.getScene("arena"),
      f = scene.pets.get("me");
    if (!f) return null;
    const parts = [f.image, ...(f.images?.values() ?? [])].filter(
      (i: any) => i?.visible,
    );
    if (!parts.length) return null;
    let l = Infinity,
      t = Infinity,
      r = -Infinity,
      b = -Infinity;
    for (const i of parts) {
      const g = i.getBounds();
      l = Math.min(l, g.left);
      t = Math.min(t, g.top);
      r = Math.max(r, g.right);
      b = Math.max(b, g.bottom);
    }
    const cam = scene.cameras.main,
      wv = cam.worldView,
      cv = w.__petGame.canvas as HTMLCanvasElement,
      rect = cv.getBoundingClientRect(),
      sx = (x: number) =>
        rect.left +
        ((x - wv.x) / wv.width) *
          cam.width *
          (rect.width / w.__petGame.scale.width) +
        cam.x * (rect.width / w.__petGame.scale.width),
      sy = (y: number) =>
        rect.top +
        ((y - wv.y) / wv.height) *
          cam.height *
          (rect.height / w.__petGame.scale.height) +
        cam.y * (rect.height / w.__petGame.scale.height);
    return {
      l: sx(l),
      t: sy(t),
      r: sx(r),
      b: sy(b),
      inParts: !f.image?.visible,
    };
  });

/** In the page: the champion runs down the court (1) or up it (-1). */
function runStraight(way: number) {
  const w = window as any,
    me = w.__snap.players.find((p: any) => p.id === "me");
  clearInterval(w.__run);
  w.__run = setInterval(() => {
    me.vx = 0;
    me.vy = 150 * way;
    me.y += me.vy * 0.05;
    me.angle = Math.atan2(me.vy, 0);
    w.__push();
  }, 50);
}

/** In the page: a pet's power goes off, as the server tells it. */
function powerGoesOff(power: string) {
  const w = window as any,
    me = w.__snap.players.find((p: any) => p.id === "me");
  w.__petEvent = (w.__petEvent ?? 95_000) + 1;
  w.__snap.events = [
    {
      id: w.__petEvent,
      kind: "pet",
      owner: "me",
      target: "me",
      power,
      x: me.x,
      y: me.y,
      color: 0xffffff,
    },
  ];
  w.__push();
}

for (const skin of SKINS)
  test(`battle ${skin}`, async ({ browser }) => {
    const { context, page } = await phone(browser);
    try {
      await practice(page, skin);
      await expect
        .poll(async () => (await battlePet(page))?.inParts, { timeout: 20_000 })
        .toBe(true);
      // The champion runs round a circle (as a player steering would), so
      // the pet trots after it, its trail showing; or stands (BATTLE_WAIT).
      if (!BATTLE_WAIT && !BATTLE_WAYS)
        await page.evaluate(() => {
          const w = window as any,
            me = w.__snap.players.find((p: any) => p.id === "me"),
            cx = me.x,
            cy = me.y,
            R = 90,
            speed = 150;
          let a = 0;
          w.__run = setInterval(() => {
            const step = (speed * 0.05) / R;
            a += step;
            const nx = cx + R * Math.cos(a) - R,
              ny = cy + R * Math.sin(a);
            me.vx = (nx - me.x) / 0.05;
            me.vy = (ny - me.y) / 0.05;
            me.x = nx;
            me.y = ny;
            me.angle = Math.atan2(me.vy, me.vx);
            w.__push();
          }, 50);
        });
      await page.waitForTimeout(1200);
      let side = 0;
      const turn = async (i: number) => {
        await page.evaluate(runStraight, i ? 1 : -1);
        await page.waitForTimeout(900);
      };
      const shot = async () => {
        const p = (await battlePet(page))!;
        // One size for all frames (the first's): 3.5 times the pet's long side
        // (it moves on while the screenshot is taken).
        side ||= 3.5 * Math.max(p.r - p.l, p.b - p.t);
        return clipAround((p.l + p.r) / 2, (p.t + p.b) / 2, side);
      };
      const { power } = PETS[PET_SKIN_BY_ID[skin]!.species];
      await frames(page, "battle", skin, shot, async (i) => {
        if (BATTLE_WAYS) await turn(i);
        if (TAP_AT.has(i)) await page.evaluate(powerGoesOff, power);
      });
      await full(page, "battle", skin);
      await page.evaluate(() => clearInterval((window as any).__run));
    } finally {
      await context.close();
    }
  });

// ---- the Shop's Pets stage (pets.spec.ts) ----
for (const skin of SKINS)
  test(`shop ${skin}`, async ({ browser }) => {
    const { context, page } = await phone(browser);
    try {
      await shopServer(page, { pets: { skins: [], active: null } });
      await openLobby(page);
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      await expect(page.locator(".fit-room")).toBeVisible();
      await page.click('[data-ui-section="pets"]');
      await expect(page.locator(".pet-grid .ui-tile").first()).toBeVisible();
      await page.click(`[data-pet-species="${skin.split("-")[1]}"]`);
      await settle(page);
      await page.click(`.pet-grid [data-pet-skin="${skin}"]`);
      await expect(page.locator(".pet-stage-show .pet-art")).toHaveAttribute(
        "data-pet-skin",
        skin,
      );
      // Its fidget starts on the pick: the frames follow it at once. The
      // stage's pet is already big: the crop is the stage round it.
      const stage = (await page.locator(".pet-stage-show").boundingBox())!;
      const pet = (await page
        .locator(".pet-stage-show .pet-art")
        .boundingBox())!;
      const side = Math.max(stage.height, pet.width * 1.6, pet.height * 1.6);
      const clip = clipAround(
        pet.x + pet.width / 2,
        pet.y + pet.height / 2,
        side,
      );
      await frames(page, "shop", skin, async () => clip);
      await full(page, "shop", skin);
    } finally {
      await context.close();
    }
  });
