import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Every recording, a song or a sound, waits its turn in one line
 * (music/decode-line.ts): iOS's WebKit has crashed decoding several at once.
 * A new library of sounds that decodes on its own works everywhere but there.
 */
const SRC = "apps/client/src";
/** Where the browser's decoder is called: `decode`, used by every library. */
const HOME = join(SRC, "music-files.ts");

/** The places in `code` that decode a recording outside the line. */
function outsideTheLine(code: string) {
  const bare = code.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, "");
  const calls = [...bare.matchAll(/\bdecodeAudioData\b.*/g)];
  const takesDecode =
    /import\s*\{[^}]*\bdecode\b[^}]*\}\s*from\s*"[^"]*music-files"/.test(bare);
  if (takesDecode)
    calls.push(...bare.matchAll(/(?<![\w.]|\.run\(\(\) =>\s*)decode\(.*/g));
  return calls.map(([call]) => call.trim());
}

describe("the decode line", () => {
  it("is where every recording decodes", () => {
    const found = readdirSync(SRC, { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".ts") && join(SRC, file) !== HOME)
      .flatMap((file) =>
        outsideTheLine(readFileSync(join(SRC, file), "utf8")).map(
          (call) => `${file}: ${call}`,
        ),
      );
    expect(found, "decode it with DECODES.run(() => decode(…))").toEqual([]);
  });

  it("tells a library that decodes on its own from one in the line", () => {
    const library = (decoding: string) =>
      `import { decode, readSong } from "../music-files";\n${decoding}`;
    expect(
      outsideTheLine(library("const b = await decode(context, bytes);")),
    ).toEqual(["decode(context, bytes);"]);
    expect(
      outsideTheLine(
        library("const b = await DECODES.run(() => decode(context, bytes));"),
      ),
    ).toEqual([]);
    expect(outsideTheLine("void context.decodeAudioData(bytes);")).toEqual([
      "decodeAudioData(bytes);",
    ]);
  });
});
