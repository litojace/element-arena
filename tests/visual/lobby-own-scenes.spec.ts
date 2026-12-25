import { expect, test, type Page } from "@playwright/test";
import { openLobby, snap } from "./helpers";
import { shopServer } from "./shop-server";

// A skin's own entrance or victory (skins/own-scene.ts), played by a tap in
// the Lobby, has the room a worn one has: its own canvas (scene-canvas.ts),
// and INVITE makes way for it (lobby/stage-aside.ts). Until 25 Dec 2026 it was
// drawn on the fighter's canvas, which cut the widest flat at both sides, over
// INVITE's word.
test.use({
  viewport: { width: 667, height: 375 },
  isMobile: true,
  hasTouch: true,
});
test.setTimeout(120_000);

type Move = "wave" | "victory";
/** One a drawing, and whether it reaches INVITE's word on this phone. */
const SCENES: [skin: string, move: Move, wide: boolean][] = [
  ["voltkit-stormcrown", "wave", false],
  ["voltkit-goldmend", "wave", true],
  ["voltkit-stormcrown", "victory", true],
  ["voltkit-goldmend", "victory", true],
  ["voltkit-stars-stripes", "victory", true],
  ["voltkit-wa-no-kokoro", "victory", true],
  ["voltkit-alma-mexicana", "victory", true],
  ["voltkit-sky-pirates", "victory", true],
  ["voltkit-hua-yun", "victory", true],
];

/** The Lobby with this skin on your fighter, its rig ready. */
async function lobbyIn(page: Page, skin: string) {
  const [champ] = skin.split("-");
  await page.addInitScript((c) => ((window as any).__savedFighter = c), champ);
  await shopServer(page, {
    looks: { [champ]: { skin, stage: 3 } },
    owned: [skin],
  });
  await openLobby(page);
  await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, {
    timeout: 40_000,
  });
}

/** Ink on the outermost columns of a canvas that shows some, at any moment. */
interface Seen {
  /** The scene's canvas: how often it had ink, and how much on its edges. */
  scene: { frames: number; edges: number };
  /** The same edges of the fighter's own canvas. */
  fighter: number;
  /** INVITE went out of the way. */
  aside: boolean;
}
/** Tap the fighter so it makes this move, and watch it to its end. */
const tapped = (page: Page, move: Move) =>
  page.evaluate(async (move): Promise<Seen> => {
    // The line is picked at random (lobby-quips.ts): one waves, one cheers.
    const real = Math.random,
      picks = [0.99, { wave: 0.01, victory: 2.5 / 30 }[move]];
    Math.random = () => picks.shift() ?? real();
    document.getElementById("lobby-fighter-tap")!.click();
    Math.random = real;
    const inked = (canvas: HTMLCanvasElement, x: number, width: number) => {
        const { data } = canvas
          .getContext("2d")!
          .getImageData(x, 0, width, canvas.height);
        let count = 0;
        for (let i = 3; i < data.length; i += 4) if (data[i] > 40) count++;
        return count;
      },
      edges = (canvas: HTMLCanvasElement) =>
        inked(canvas, 0, 1) + inked(canvas, canvas.width - 1, 1),
      layer = document.querySelector(".lobby-layer")!,
      seen: Seen = {
        scene: { frames: 0, edges: 0 },
        fighter: 0,
        aside: false,
      },
      start = performance.now();
    while (performance.now() - start < 2600) {
      const scene = document.querySelector<HTMLCanvasElement>(".stage-scene"),
        fighter = document.querySelector<HTMLCanvasElement>(
          "#lobby-fighter-art canvas",
        )!;
      if (scene?.width && inked(scene, 0, scene.width)) {
        seen.scene.frames++;
        seen.scene.edges = Math.max(seen.scene.edges, edges(scene));
      }
      seen.fighter = Math.max(seen.fighter, edges(fighter));
      seen.aside ||= layer.classList.contains("is-invite-aside");
      await new Promise((done) => setTimeout(done, 80));
    }
    return seen;
  }, move);

for (const [skin, move, wide] of SCENES)
  test(`${skin}'s own ${move === "wave" ? "entrance" : "victory"} plays whole in the Lobby`, async ({
    page,
  }, info) => {
    await lobbyIn(page, skin);
    const watching = tapped(page, move);
    await page.waitForTimeout(1000);
    await snap(page, info, `lobby-own-${move}-${skin}`);
    const { scene, fighter, aside } = await watching;
    expect(scene.frames, "plays on the scene's canvas").toBeGreaterThan(0);
    expect(scene.edges, "cut at the scene's canvas").toBe(0);
    expect(fighter, "cut at the fighter's canvas").toBe(0);
    expect(aside, "INVITE makes way").toBe(wide);
  });
