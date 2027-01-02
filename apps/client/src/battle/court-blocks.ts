/*
 * What stands on a battle's ground (moved from arena-scene.ts): a court's
 * stone blocks, painted and placed as pictures that sort with the fighters,
 * and each frame which of them, Grumblecrag's pillars or the Spire's cover
 * is up, for the effects to pass behind. Each is one of ArenaScene's
 * methods, called as before, and works on that scene (`this`); the blocks
 * placed stay on it (`courtBlocks`, `activeBlocks`).
 */
import {
  type CourtLayout,
  layoutOf,
  shiftingUp,
} from "../../../../packages/shared/src/index";
import { reducedMotion, state } from "../app/app-state";
import type { CourtId } from "../arena-courts";
import type { PaintJob } from "../court-paint/jobs";
import { kit } from "../phaser-runtime";
import type { ArenaScene } from "./arena-scene";
import { battleQuality, floorBake } from "./scene-deps";
import { fighterDepth } from "./scene-draw";

/** A court's blocks as pictures to paint (once per court and layout). */
export function blockJobs(court: CourtId, layout: CourtLayout): PaintJob[] {
  const layoutKey = kit.courtLayoutKey(court, layout);
  return kit.courtBlocks(layout).map(({ o, shifting }, index) => ({
    kind: "block",
    court,
    layoutKey,
    index,
    foot: o,
    shifting,
    bake: floorBake(),
  }));
}

/** Place a court's blocks, painted across frames (once per court and layout). */
export function ensureBlocks(
  this: ArenaScene,
  id: CourtId,
  layout: CourtLayout,
) {
  const name = kit.courtLayoutKey(id, layout);
  if (this.courtBlocks.has(name)) return this.courtBlocks.get(name)!;
  const made = kit.courtBlocks(layout).map(({ o, shifting }, i) => {
    const frame = kit.courtBlockFrame(o),
      key = `court-block-${name}-${i}`;
    const img = this.add
      .image(frame.x, frame.y, key)
      .setOrigin(0)
      .setScale(1 / (this.floorScale.get(key) ?? 1))
      // Sorts by its front edge, in the same band as the fighters (see fighterDepth).
      .setDepth(fighterDepth(o.y + o.h))
      .setVisible(false);
    return { img, o: kit.coverOf(id, o), shifting };
  });
  this.courtBlocks.set(name, made);
  return made;
}

/**
 * Blocks on show each frame: the Shifting Ruins block only while it's up,
 * Grumblecrag's pillars crumbling and rising, and the cover effects sort
 * behind (see Fx.at).
 */
export function updateBlocks(
  this: ArenaScene,
  t: number,
  pillars?: readonly { broken: boolean }[],
) {
  const spire = this.spireView;
  if (spire && this.spireRig) {
    const s = state?.raid?.spire;
    const cleared = !!s && s.clearedAt !== undefined && s.kind !== "boss";
    this.spireRig.update(
      this.time.now,
      cleared,
      reducedMotion,
      battleQuality.current() === "low",
      kit.fxFor(this),
    );
    // While the stairs are open, the next floor is painted (never mid-fight).
    const after =
      s && s.clearedAt !== undefined
        ? kit.nextSpireCourtView(spire)
        : undefined;
    // (Only a floor this party may climb to.)
    const next = after && after.floor <= (s?.ceiling ?? 0) ? after : undefined;
    const ahead = next ? `${next.floor}` : "";
    if (next && ahead !== this.spirePrepared) {
      this.spirePrepared = ahead;
      this.spireRig.prepare(next);
      this.summitAhead =
        next.kind === "boss" ? kit.spireSummitFloorId(next.zone) : "";
    }
    if (next && this.summitAhead) {
      const job = this.floorJob(this.summitAhead);
      if (!job || this.ground?.ahead(job, kit.summitFrom(this.summitAhead)))
        this.summitAhead = "";
    }
    if (spire.kind !== "boss") {
      kit.fxFor(this).setOccluders(this.spireRig.covers, fighterDepth);
      return;
    }
  }
  if (this.courtRaid && this.pillarRig) {
    const covers = this.pillarRig.update(
      this.time.now,
      pillars ?? [],
      reducedMotion,
      battleQuality.current() === "low",
    );
    kit.fxFor(this).setOccluders(covers, fighterDepth);
    return;
  }
  const list = this.activeBlocks && this.courtBlocks.get(this.activeBlocks);
  // Effects pass behind the blocks on show (see Fx.at); none off the courts.
  kit
    .fxFor(this)
    .setOccluders(
      list ? list.filter(({ img }) => img.visible).map(({ o }) => o) : [],
      fighterDepth,
    );
  if (!list) return;
  for (const { img, shifting } of list) {
    if (shifting) img.setVisible(shiftingUp(layoutOf(state ?? {}), t));
    // The stone fills its footprint, so whatever stands behind it is clear
    // of the picture: blocks stay solid.
    img.setAlpha(1);
  }
}
