import { DOMParser } from "@xmldom/xmldom";
import { describe, expect, it } from "vitest";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import { creatureSvg } from "../../apps/client/src/creature-design";
import {
  canRaise,
  withBentArms,
  type Bend,
} from "../../scripts/store-art/bent-arms";
import { FORMATS } from "../../scripts/store-art/formats";
import { openMicNight } from "../../scripts/store-art/v8/index";
import { singing } from "../../scripts/store-art/v9/song";

// The App Store's key art, "Open-mic night" (docs/store/creative-assets.md):
// v8 with version 1's champions, v9 with the 2.0 ones.
const PLACEMENTS = FORMATS.filter((f) => f.name !== "universal");

/** Every picture in the art: its name, its SVG, and where it is (px). */
const pictures = (html: string) =>
  [
    ...html.matchAll(
      /<img alt="([^"]*)" src="data:image\/svg\+xml;base64,([^"]+)" style="[^"]*?top:([\d.-]+)px;height:([\d.-]+)px/g,
    ),
  ].map(([, name, data, top, height]) => ({
    name,
    svg: Buffer.from(data, "base64").toString("utf8"),
    top: Number(top),
    height: Number(height),
  }));

/** The singers themselves: their shadows are the same pictures with no edge light. */
const singer = (html: string, id: string) =>
  pictures(html).filter(
    ({ svg }) => svg.includes(`mouth-${id}"`) && svg.includes('result="solid"'),
  );

function xmlFault(svg: string) {
  let fault = "";
  try {
    new DOMParser({
      onError: (level: string, message: string) => {
        if (level !== "warning") fault ||= message;
      },
    }).parseFromString(svg, "image/svg+xml");
  } catch (error) {
    fault ||= String(error);
  }
  return fault;
}

describe("the open-mic night store art", () => {
  it.each(["v8", "v9"])("draws every champion of %s as a whole SVG", (art) => {
    for (const format of PLACEMENTS) {
      const all = pictures(openMicNight(art, format));
      expect(all.length).toBeGreaterThan(10);
      expect(
        all
          .map(({ name, svg }) => ({ name, fault: xmlFault(svg) }))
          .filter(({ fault }) => fault),
        `${art} ${format.name}`,
      ).toEqual([]);
    }
  });

  // Auralynx's bent arm took the end of its layer with its bracelet: the
  // picture was a broken-image icon in the crowd.
  it("bends an arm of any champion that has one without breaking its SVG", () => {
    const bend: Bend = {
      spine: [
        [117, 122, 7],
        [140, 130, 7],
        [132, 110, 7],
      ],
      wrist: 0.7,
    };
    for (const id of FIGHTER_IDS.filter(canRaise))
      for (const view of ["down", "up"] as const)
        for (const skin of [undefined, { skin: `${id}-neon-campus` }]) {
          const svg = withBentArms(id, { left: bend, right: bend }, view, () =>
            creatureSvg(id, view, undefined, undefined, "happy", skin),
          );
          expect(xmlFault(svg), `${id} ${view} ${skin?.skin ?? ""}`).toBe("");
        }
  });

  it("says which face it found no mouth on", () => {
    expect(() => singing("voltkit")("<svg></svg>")).toThrow(/voltkit/);
  });

  it("opens each singer's mouth and closes its paw on a microphone", () => {
    for (const format of PLACEMENTS) {
      const html = openMicNight("v9", format);
      for (const [id, arm] of [
        ["tidefin", "armL"],
        ["cindrake", "armL"],
        ["voltkit", "armR"],
      ]) {
        const singers = singer(html, id);
        expect(singers, `${id}, ${format.name}`).toHaveLength(1);
        expect(singers[0].svg, id).toContain(`hold-${arm}"`);
      }
    }
  });

  // v8's black silhouettes stretched the 2.0 fins and spikes into streaks
  // that read as smoke.
  it("throws v9's shadows softly, in the floor's violet, never in black", () => {
    const BLACK = "filter:brightness(0) blur";
    for (const format of PLACEMENTS) {
      const html = openMicNight("v9", format);
      expect(html, format.name).not.toContain(BLACK);
      // Three singers and the Quillpup at the front.
      expect(html.match(/<filter id="soft-shadow-/g)).toHaveLength(4);
    }
    expect(openMicNight("v8", PLACEMENTS[0])).toContain(BLACK);
  });

  it("keeps the foot of Cindrake's stand in Apple's safe area", () => {
    for (const format of PLACEMENTS) {
      const [{ svg, top, height }] = singer(
        openMicNight("v9", format),
        "cindrake",
      );
      const [, boxTop, , boxHeight] = /viewBox="([^"]+)"/
        .exec(svg)![1]
        .split(" ")
        .map(Number);
      const plate = /<ellipse cx="[^"]+" cy="([^"]+)" rx="11" ry="3.6"/.exec(
        svg,
      )!;
      const EDGE = 0.85;
      const lowest = Number(plate[1]) + 3.6 + EDGE;
      expect(
        top + ((lowest - boxTop) * height) / boxHeight,
        format.name,
      ).toBeLessThanOrEqual(format.safe.y + format.safe.h);
    }
  });
});
