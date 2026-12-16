import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";

/**
 * Blinks fade (owner, 16 Dec: "những hiệu ứng chớp hiện/tắt trong game từ
 * giờ nên được thiết kế fade sẽ thẫm mỹ hơn"). A light, a ping or a badge
 * that goes on or off comes and goes over a few frames, never in one.
 */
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
  it("no client stylesheet steps an animation (steps() switches in one frame)", () => {
    const found: string[] = [];
    for (const file of cssFiles()) {
      const css = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
      css.split("\n").forEach((line, i) => {
        if (/steps\(|step-start|step-end/.test(line))
          found.push(`${file}:${i + 1}: ${line.trim()}`);
      });
    }
    expect(found, "use eased keyframes with short ramps instead").toEqual([]);
  });

  it("each ping ring rises out of nothing rather than starting at full", () => {
    const pings: [string, string][] = [
      ["apps/client/src/lobby.css", "lobby-badge-ping"],
      ["apps/client/src/chat/chat.css", "chat-unread-ping"],
      ["apps/client/src/plaza/plaza.css", "pz-map-ping"],
      ["apps/client/src/plaza/plaza.css", "pz-fish-ring"],
      ["apps/client/src/plaza/plaza.css", "pz-flash"],
      ["apps/client/src/themes/poster/lobby-dens.css", "den-beacon"],
    ];
    for (const [file, name] of pings) {
      const body = keyframes(readFileSync(file, "utf8"), name);
      expect(body, `${name} in ${file}`).toBeDefined();
      expect(startOpacity(body!), `${name} starts at opacity 0`).toBe("0");
    }
  });
});
