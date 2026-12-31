import { describe, expect, it } from "vitest";
import {
  SPRITE_H,
  SPRITE_W,
  inSpriteFrame,
  spriteRect,
} from "../../apps/client/src/plaza/plaza-sprite";
import { PLAZA_SPRITE_TOP } from "../../apps/client/src/plaza/plaza-cosmetics";
import {
  CREATURE_VIEWBOX,
  creatureSvg,
} from "../../apps/client/src/creature-design";
import { fighterFrame } from "../../apps/client/src/animation/fighter-frame";

// The Plaza's fighters are painted in the measured fighter frame (every
// look's reach, animation/fighter-frame.ts), not the card's 0 -12 200 202,
// which cut crests and crowns (owner, 15 Dec: no frame limits). The art
// keeps its size and its feet: the card frame lands where it always did.
const [cx, cy, cw, ch] = CREATURE_VIEWBOX.split(" ").map(Number);
const frame = fighterFrame(["down", "left", "right", "up"]);

describe("the Plaza's fighter sprites", () => {
  it("are painted in a frame that holds the card's", () => {
    expect([SPRITE_W, SPRITE_H]).toEqual([frame[2], frame[3]]);
    expect(frame[0]).toBeLessThanOrEqual(cx);
    expect(frame[1]).toBeLessThanOrEqual(cy);
    expect(frame[0] + frame[2]).toBeGreaterThanOrEqual(cx + cw);
    expect(frame[1] + frame[3]).toBeGreaterThanOrEqual(cy + ch);
  });

  it("draw the art at its usual scale, the card frame where it was", () => {
    const s = 84;
    const r = spriteRect(s);
    const k = r.w / frame[2];
    // The card frame's corners inside the drawn sprite…
    const left = r.x + (cx - frame[0]) * k,
      top = r.y + (cy - frame[1]) * k;
    // …are where the old drawImage(im, -s/2, -s·TOP, s, s·202/200) put them.
    expect(k).toBeCloseTo(s / cw, 9);
    expect(left).toBeCloseTo(-s / 2, 9);
    expect(top).toBeCloseTo(-s * PLAZA_SPRITE_TOP, 9);
    expect(top + ch * k).toBeCloseTo(-s * PLAZA_SPRITE_TOP + s * (ch / cw), 9);
  });

  it("are drawn from the art's own picture with only its frame changed", () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${CREATURE_VIEWBOX}"><path d="M0 0h1"/></svg>`;
    for (const url of [
      "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg),
      "data:image/svg+xml;base64," + btoa(svg),
    ]) {
      const out = decodeURIComponent(inSpriteFrame(url).split(",")[1]);
      expect(out).toBe(svg.replace(CREATURE_VIEWBOX, frame.join(" ")));
    }
  });

  // It rose with each jump, over the Plaza's own (25 Dec).
  it("carry no shadow of their own: the Plaza casts the one", () => {
    const svg = creatureSvg("cindrake", "down");
    expect(svg).toContain("fighter-shadow");
    const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    const out = decodeURIComponent(inSpriteFrame(url).split(",")[1]);
    expect(out).not.toContain("fighter-shadow");
    expect(out).toContain("fighter-character");
  });

  it("keep a picture outside the card frame in its own frame, unstretched", () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"/>`;
    const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    const out = decodeURIComponent(inSpriteFrame(url).split(",")[1]);
    expect(out).toContain(`viewBox="${frame.join(" ")}"`);
    expect(out).toContain(`x="${cx}" y="${cy}" width="${cw}" height="${ch}"`);
  });
});
