import { readFileSync } from "node:fs";

/** How big a WebP with alpha is, from its header (VP8X). */
export function webpSize(file: string) {
  const head = readFileSync(file).subarray(0, 30),
    kind = head.toString("latin1", 12, 16);
  if (kind !== "VP8X") throw Error(`${file}: "${kind}", not a VP8X picture`);
  return {
    width: head.readUIntLE(24, 3) + 1,
    height: head.readUIntLE(27, 3) + 1,
  };
}
