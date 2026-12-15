import { expect, test, type Page } from "@playwright/test";
import { openLobby } from "./helpers";
import { GOLDMEND_LOOK } from "../../apps/client/src/skins/goldmend-look";
import { RIG_TIER } from "../../apps/client/src/animation/rig-depth";

// A pet is never covered by its fighter's halo (owner, 15 Dec: "nhớ là vòng
// nằm sau pet nha"). In the Lobby the pet's canvas lies under the
// fighter's (it stands behind the fighter's edge), and the halo and glow
// behind the fighter are cut out wherever the pet is (pets/lobby-pet-cutout.ts).
// So, with the fighter's own body and front layers hidden, nothing the
// fighter's canvas still draws (its halo, glow, aura, floor) may lie over
// the pet's solid pixels: at rest and through the moves the Lobby plays.
const CHAMPS = Object.keys(GOLDMEND_LOOK);
/** The preview's layers behind the rig end below this depth (rig at 2). */
const BEHIND = 2 + RIG_TIER.under / 2;
const PET = "sproutling";
/** Some of the Lobby's tap moves (lobby-quips.ts QUIP_MOVE_MS). */
const MOVES: [string, number][] = [
  ["idle", 900],
  ["wave", 900],
  ["victory", 900],
  ["jump", 500],
  ["skill3", 700],
];

/** The account wears `champ`'s Goldmend at Stage III, its pet taken along. */
async function wear(page: Page, champ: string) {
  await page.addInitScript(
    ({ champ, pet }) => {
      const w = window as any;
      const skin = `${champ}-goldmend`;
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
            j.owned = [...(j.owned ?? []), skin];
            j.looks = { ...(j.looks ?? {}), [champ]: { skin, stage: 3 } };
            j.awakening = {
              ...(j.awakening ?? {}),
              [skin]: { wins: 999, peril3: true, stage: 3 },
            };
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
    { champ, pet: PET },
  );
}

/**
 * Through the moves: the most pixels of the fighter's canvas (only its
 * layers behind the fighter left) with alpha over 12 that lie on the pet's
 * solid pixels (a ≥ 250), the move that did it, and the fewest solid pixels.
 */
/**
 * More than this alpha (of 255) behind the fighter, over the pet, covers it.
 * Fainter is a trace of the halo's soft light (drawn at 16%) where the pet
 * hovered to since the fighter's last frame: 6 to 9% seen, invisible on it.
 */
const FAINT = 40;
const haloOverPet = (page: Page, moves: [string, number][]) =>
  page.evaluate(
    async ({ moves, behind, FAINT }) => {
      const host = [
        ...document.querySelectorAll<HTMLElement>("#lobby-fighter *"),
      ].find((e) => (e as any).__rig) as any;
      const scene = host.__rig.root.scene;
      // Only what is drawn behind the fighter stays (its halo, glow, aura
      // and floor, all under the cut-out's depth): the camera skips the rest,
      // the fighter's parts and the pieces it adds as it moves.
      const hideFront = () => {
        for (const o of scene.children.list)
          if (
            o.depth > behind &&
            !String(o.texture?.key ?? "").startsWith("preview-cutout")
          )
            scene.cameras.main.ignore(o);
      };
      const preview = (window as any).__lobbyPreview;
      const pet = document.querySelector<HTMLCanvasElement>(
        "#lobby-fighter > .lobby-pet",
      )!;
      const fighter = document.querySelector<HTMLCanvasElement>(
        "#lobby-fighter-art > canvas",
      )!;
      const read = (c: HTMLCanvasElement) => {
        const copy = document.createElement("canvas");
        copy.width = c.width;
        copy.height = c.height;
        const g = copy.getContext("2d", { willReadFrequently: true })!;
        g.drawImage(c, 0, 0);
        return g.getImageData(0, 0, c.width, c.height).data;
      };
      const sample = () => {
        const pd = read(pet),
          fd = read(fighter);
        const pr = pet.getBoundingClientRect(),
          fr = fighter.getBoundingClientRect();
        const pk = pr.width / pet.width,
          fk = fighter.width / fr.width;
        let solid = 0,
          over = 0;
        for (let y = 0; y < pet.height; y += 2)
          for (let x = 0; x < pet.width; x += 2) {
            if (pd[(y * pet.width + x) * 4 + 3] < 250) continue;
            solid++;
            const fx = Math.floor((pr.left + (x + 0.5) * pk - fr.left) * fk),
              fy = Math.floor((pr.top + (y + 0.5) * pk - fr.top) * fk);
            if (fx < 0 || fy < 0 || fx >= fighter.width || fy >= fighter.height)
              continue;
            if (fd[(fy * fighter.width + fx) * 4 + 3] > FAINT) over++;
          }
        return { solid, over };
      };
      const worst = { solid: 1e9, over: 0, move: "" };
      for (const [move, ms] of moves) {
        if (move !== "idle") preview.play(move, ms);
        const t0 = performance.now();
        while (performance.now() - t0 < ms) {
          // Twice: a piece added in one frame is skipped from the next.
          for (let i = 0; i < 2; i++) {
            hideFront();
            await new Promise((r) => requestAnimationFrame(() => r(0)));
          }
          const s = sample();
          worst.solid = Math.min(worst.solid, s.solid);
          if (s.over > worst.over) Object.assign(worst, { over: s.over, move });
        }
      }
      return worst;
    },
    { moves, behind: BEHIND, FAINT },
  );

test.use({
  viewport: { width: 844, height: 390 },
  isMobile: true,
  hasTouch: true,
});

for (const champ of CHAMPS)
  test(`no halo or glow covers the pet beside ${champ}'s Goldmend`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await wear(page, champ);
    await openLobby(page);
    await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, {
      timeout: 30_000,
    });
    await expect(page.locator(".lobby-pet")).toHaveClass(/is-rigged/, {
      timeout: 20_000,
    });
    await page.waitForTimeout(800);
    // The cut-out: the pet's picture, erasing, between what is drawn behind
    // the fighter and the fighter, over the pet's whole box.
    const cut = await page.evaluate((behind) => {
      const host = [
        ...document.querySelectorAll<HTMLElement>("#lobby-fighter *"),
      ].find((e) => (e as any).__rig) as any;
      const rig = host.__rig;
      const scene = rig.root.scene;
      const parts = scene.children.list.filter((o: any) =>
        String(o.texture?.key ?? "").startsWith("preview-cutout"),
      );
      const pet = document
        .querySelector("#lobby-fighter > .lobby-pet")!
        .getBoundingClientRect();
      const canvas = scene.game.canvas as HTMLCanvasElement;
      const c = canvas.getBoundingClientRect(),
        k = canvas.width / c.width,
        cam = scene.cameras.main;
      // Where the pet's box lies in the world, and the cut-outs' union.
      const a = cam.getWorldPoint(
          (pet.left - c.left) * k,
          (pet.top - c.top) * k,
        ),
        b = cam.getWorldPoint(
          (pet.right - c.left) * k,
          (pet.bottom - c.top) * k,
        );
      const x0 = Math.min(...parts.map((o: any) => o.x)),
        y0 = Math.min(...parts.map((o: any) => o.y)),
        x1 = Math.max(...parts.map((o: any) => o.x + o.displayWidth)),
        y1 = Math.max(...parts.map((o: any) => o.y + o.displayHeight));
      return {
        count: parts.length,
        // Phaser.BlendModes.ERASE (phaser/src/renderer/BlendModes.js).
        erase: parts.every((o: any) => o.blendMode === 17),
        depthOk: parts.every(
          (o: any) => o.depth <= behind && o.depth > rig.under.depth,
        ),
        covers:
          x0 <= a.x + 0.5 &&
          y0 <= a.y + 0.5 &&
          x1 >= b.x - 0.5 &&
          y1 >= b.y - 0.5,
      };
    }, BEHIND);
    expect(cut.count, "the pet is cut out").toBeGreaterThan(0);
    expect(cut.erase, "the cut-out erases").toBe(true);
    expect(cut.depthOk, "between the layers behind and the fighter").toBe(true);
    expect(cut.covers, "over the pet's whole box").toBe(true);
    // And on screen: at most a stray trace where the pet hovered on since
    // the fighter's last frame (1% of its solid pixels).
    const r = await haloOverPet(page, MOVES);
    expect(r.solid, "the pet is drawn").toBeGreaterThan(100);
    expect(r.over, `halo or glow over the pet (${r.move})`).toBeLessThanOrEqual(
      r.solid * 0.01,
    );
  });
