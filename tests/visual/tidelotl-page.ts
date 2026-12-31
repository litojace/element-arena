// Tidelotl on the boss review page (openBossReview): set its fight, draw it,
// and read back what its rig placed. For version 1's axolotl
// (tidelotl.spec.ts) and the crab king of 2.0 (tidelotl-castle.spec.ts).
import type { Page } from "@playwright/test";

/** Set Tidewyrm's state and draw it for `frames` frames from `clock`. */
export const draw = (
  page: Page,
  o: {
    phase?: number;
    clock: number;
    frames?: number;
    step?: number;
    angle?: number;
    reduced?: boolean;
    setup?: string;
    /** Run before every frame (row, boss, n). */
    each?: string;
  },
) =>
  page.evaluate(
    ({ phase, clock, frames, step, angle, reduced, setup, each }) => {
      const r = (window as any).__bossReview,
        row = r.rows.find((x: any) => x.id === "tidewyrm"),
        boss = row.state.players.find((p: any) => p.raidBoss);
      if (angle !== undefined) boss.angle = angle;
      if (setup) new Function("row", "boss", setup)(row, boss);
      const every = each ? new Function("row", "boss", "n", each) : undefined;
      for (let n = 0; n < frames; n++) {
        every?.(row, boss, n);
        r.frame(phase, clock + n * step, reduced, ["tidewyrm"]);
      }
    },
    {
      phase: o.phase ?? 1,
      clock: o.clock,
      frames: o.frames ?? 1,
      step: o.step ?? 0.05,
      angle: o.angle,
      reduced: o.reduced ?? false,
      setup: o.setup,
      each: o.each,
    },
  );
/** Strand it: exposed, with an island's sand right under it. */
export const STRAND =
  "row.state.raid.exposedUntil = 99;" +
  "row.state.raid.islands = [{ x: boss.x, y: boss.y, radius: 220, sunk: false }]";
export const rig = (page: Page) =>
  page.evaluate(async () => {
    const r = (window as any).__bossReview,
      scene = r.rows[0].g.scene,
      root = scene.children.list.find(
        (o: any) => o.name === "vector-boss-tidewyrm",
      );
    const { tidelotlSkinPhase } = await import(
      "/@fs" +
        (window as any).__lotlRoot +
        "/apps/client/src/boss-tidelotl-rig.ts"
    ).catch(() => ({}) as any);
    const parts: Record<string, any> = {};
    for (const o of root?.list.flatMap((c: any) => c.list ?? []) ?? [])
      if (o.visible && o.type === "Image")
        parts[o.name.replace("vector-part-", "")] = {
          x: o.x,
          y: o.y,
          alpha: o.alpha,
          frame: o.frame.name,
          cropped: o.isCropped,
          texture: o.texture.key,
          tint: o.tintTopLeft,
          // which way what hangs down in its picture points now (above 0: down)
          hangs: Math.cos(o.rotation) * o.scaleY,
          // where its lower end is, from side to side (a leg's foot)
          foot:
            o.x -
            Math.sin(o.rotation) * (1 - o.originY) * o.frame.height * o.scaleY,
        };
    const textures = r.game.textures
      .getTextureKeys()
      .filter((k: string) => k.startsWith("lotl-") || k.startsWith("vtide-"));
    return {
      visible: !!root?.visible,
      facing: root?.getData("facing"),
      ring:
        root?.list.find((o: any) => o.name === "vector-boss-front")
          ?.commandBuffer.length ?? -1,
      parts,
      textures: textures.sort(),
      bytes: textures
        .map((k: string) => r.game.textures.get(k).source[0])
        .reduce((sum: number, t: any) => sum + t.width * t.height * 4, 0),
      skinPhase: tidelotlSkinPhase ? tidelotlSkinPhase(scene) : -1,
    };
  });
export const ids = (parts: Record<string, any>, re: RegExp) =>
  Object.keys(parts).filter((id) => re.test(id));
/** Tell the page where the repo is, for `rig` to load the client's own code. */
export const knowsTheRepo = (page: Page) =>
  page.addInitScript((root) => {
    (window as any).__lotlRoot = root;
  }, process.cwd());
