import { readFileSync } from "node:fs";

/** How big a WebP is, from its header: with alpha (VP8X) or without (VP8). */
export function webpSize(file: string) {
  const head = readFileSync(file).subarray(0, 30),
    kind = head.toString("latin1", 12, 16);
  if (kind === "VP8 ")
    return {
      width: head.readUInt16LE(26) & 0x3fff,
      height: head.readUInt16LE(28) & 0x3fff,
    };
  if (kind !== "VP8X")
    throw Error(`${file}: "${kind}", neither a VP8X nor a VP8 picture`);
  return {
    width: head.readUIntLE(24, 3) + 1,
    height: head.readUIntLE(27, 3) + 1,
  };
}
