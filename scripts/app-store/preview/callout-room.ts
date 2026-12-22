/**
 * What an ultimate's name must keep clear of in a fight shot (README.md
 * here, "Callouts clear the HUD"), for the director (director.ts,
 * `keepClear`): the HUD's words and the edit's overlays on the screen,
 * and where each callout stands in the world, frame by frame.
 *
 * Where the callouts stand comes from a measuring run of the same shot
 * (record.spec.ts writes app-preview/callouts/<device>-<shot>.json every
 * run; clearance.ts). A shot replays a dump, so its callouts are cast at
 * the same frames and spots each run; only the camera moves them on the
 * screen. With no measuring run yet, the director frames as before.
 */
import { existsSync, readFileSync } from "node:fs";
import { OUT } from "./devices";
import type { Box, FrameCallouts } from "./clearance";

type Cut = { shot: string; words?: string[] };

/** The overlays laid over any cut of this shot, in the page's CSS px. */
export function overlayBoxes(
  device: string,
  shot: string,
): { label: string; box: Box }[] {
  const boxesFile = `${OUT}/overlays/${device}/boxes.json`;
  if (!existsSync(boxesFile))
    throw new Error(
      `callout-room: no ${boxesFile}; run overlays.spec.ts before filming ${device} ${shot}`,
    );
  const boxes: Record<string, Box> = JSON.parse(
    readFileSync(boxesFile, "utf8"),
  );
  const cuts: Cut[] = JSON.parse(
    readFileSync(new URL("./cuts.json", import.meta.url), "utf8"),
  ).cuts;
  const names = new Set(
    cuts.filter((c) => c.shot === shot).flatMap((c) => c.words ?? []),
  );
  return [...names].map((name) => {
    const box = boxes[name];
    if (!box)
      throw new Error(
        `callout-room: ${boxesFile} has no box for "${name}" (${shot})`,
      );
    return { label: `overlay ${name}`, box };
  });
}

export type KeepClear = {
  /** Where the battle canvas (the camera's view) sits on the page, CSS px. */
  canvas: Box;
  /** HUD words and overlays, in CSS px. */
  boxes: Box[];
  /** Per filmed frame, every callout's box in the world. */
  callouts: Box[][];
};

/**
 * From the last measuring run of this device and shot: each frame's
 * callouts in the world, and every HUD word seen on the screen (each
 * element's boxes over the shot, joined), plus the overlays. Null when the
 * shot has not been measured yet.
 */
export function keepClear(
  device: string,
  shot: string,
  css: { width: number; height: number },
): KeepClear | null {
  const file = `${OUT}/callouts/${device}-${shot}.json`;
  if (!existsSync(file)) return null;
  const frames: FrameCallouts[] = JSON.parse(readFileSync(file, "utf8"));
  const canvas = frames.find((f) => f.canvas)?.canvas;
  if (!canvas)
    throw new Error(
      `callout-room: ${file} has no canvas box; measure ${device} ${shot} again`,
    );
  const hud = new Map<string, Box>();
  for (const f of frames)
    for (const h of f.hud ?? []) {
      const b = h.box;
      // Only what is on the screen.
      if (b.x > css.width || b.y > css.height || b.x + b.w < 0 || b.y + b.h < 0)
        continue;
      const was = hud.get(h.label);
      hud.set(h.label, was ? join(was, b) : b);
    }
  return {
    canvas,
    boxes: [...hud.values(), ...overlayBoxes(device, shot).map((o) => o.box)],
    callouts: frames.map((f) => f.callouts.map((c) => c.world)),
  };
}

function join(a: Box, b: Box): Box {
  const x = Math.min(a.x, b.x),
    y = Math.min(a.y, b.y);
  return {
    x,
    y,
    w: Math.max(a.x + a.w, b.x + b.w) - x,
    h: Math.max(a.y + a.h, b.y + b.h) - y,
  };
}
