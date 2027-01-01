import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";

/**
 * Blinks fade (owner, 16 Dec: "những hiệu ứng chớp hiện/tắt trong game từ
 * giờ nên được thiết kế fade sẽ thẫm mỹ hơn"). A sparkle, a ping or a badge
 * that goes on or off comes and goes over a few frames, never in one.
 * Lights that switch hard in real life keep their hard blink (owner, 16 Dec:
 * "nếu nói về DEN thì những ánh đèn nào mà thực tế nó ko fade in/out thì m
 * đừng chỉnh cứ để nó chớp tắt cho giống thực tế"; CLAUDE.md, "Effects fade
 * in and out, never blink"): those are listed in REAL_LIGHTS, each with why.
 */

/** Stepped animations allowed: real-world lights, by the selector's class. */
const REAL_LIGHTS: Record<string, string> = {
  "den-blink":
    "den LEDs, the arcade sign and button, marquee bulbs, the plane's light: real lights switch hard",
  "den-window": "a den's windows: a room's light switches on and off",
  "den-neon": "neon signs stutter hard, as real neon does",
};
/**
 * Painted film strips: steps() turns from one drawing to the next and
 * nothing goes on or off. By the class: its keyframes, which only slide, and
 * the theme stylesheet they are in.
 */
const FILM_STRIPS: Record<string, { file: string; slides: string }> = {
  // The welcome ship's pennant: 36 painted waves of cloth.
  "deck-pennant": { file: "welcome-deck.css", slides: "deck-pennant" },
  // A comic's great fires: 16 drawings of one fire.
  "sc-loop": { file: "story-loops.css", slides: "sc-loops-on" },
};
const cssFiles = () =>
  execSync("git ls-files 'apps/client/src/*.css' 'apps/client/src/**/*.css'", {
    encoding: "utf8",
  })
    .split("\n")
    .filter(Boolean);

/** The body of `@keyframes name { … }` in `css`, or undefined. */
function keyframes(css: string, name: string) {
  const at = css.indexOf(`@keyframes ${name} {`);
  if (at < 0) return undefined;
  let depth = 0;
  for (let i = css.indexOf("{", at); i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}" && --depth === 0)
      return css.slice(css.indexOf("{", at) + 1, i);
  }
  return undefined;
}

/** The opacity a keyframes body starts at (its `0%` or `from` stop). */
function startOpacity(body: string) {
  const first = body.match(/(?:^|[\s,}])(?:0%|from)\s*(?:,[^{]*)?\{([^}]*)\}/);
  const opacity = first?.[1].match(/opacity:\s*([^;]+);/)?.[1].trim();
  return opacity;
}

describe("blinks fade, never cut", () => {
  it("no client stylesheet steps an animation (steps() switches in one frame), but for real lights", () => {
    const found: string[] = [];
    for (const file of cssFiles()) {
      const css = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
      // Each rule, with the selector it belongs to.
      for (const rule of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        if (!/steps\(|step-start|step-end/.test(rule[2])) continue;
        const selector = rule[1].trim();
        const allowed = { ...REAL_LIGHTS, ...FILM_STRIPS };
        if (Object.keys(allowed).some((c) => selector.includes(`.${c}`)))
          continue;
        found.push(`${file}: ${selector}`);
      }
    }
    expect(
      found,
      "use eased keyframes with short ramps, or list a real light in REAL_LIGHTS or a painted strip in FILM_STRIPS",
    ).toEqual([]);
  });

  it("the real lights it lets blink hard are still there (a stale list hides nothing)", () => {
    const css = readFileSync(
      "apps/client/src/themes/poster/lobby-dens.css",
      "utf8",
    );
    for (const light of Object.keys(REAL_LIGHTS))
      expect(css, light).toMatch(
        new RegExp(`\\.${light} \\{[^}]*steps\\(1\\)`),
      );
  });

  it("a film strip only slides from drawing to drawing, never fades or hides", () => {
    for (const [strip, { file, slides }] of Object.entries(FILM_STRIPS)) {
      const css = readFileSync(`apps/client/src/themes/poster/${file}`, "utf8");
      const properties = keyframes(css, slides)?.match(/[\w-]+(?=:)/g);
      expect([...new Set(properties)], strip).toEqual(["transform"]);
    }
  });

  it("each ping ring rises out of nothing rather than starting at full", () => {
    const pings: [string, string][] = [
      ["apps/client/src/lobby.css", "lobby-badge-ping"],
      ["apps/client/src/chat/chat.css", "chat-unread-ping"],
      ["apps/client/src/plaza/plaza.css", "pz-map-ping"],
      ["apps/client/src/plaza/plaza.css", "pz-fish-ring"],
    ];
    for (const [file, name] of pings) {
      const body = keyframes(readFileSync(file, "utf8"), name);
      expect(body, `${name} in ${file}`).toBeDefined();
      expect(startOpacity(body!), `${name} starts at opacity 0`).toBe("0");
    }
  });
});
