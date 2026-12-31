/** Reads a take's file (cast.ts), gzipped or plain. */
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";

/** SWAP=1: the other friend is the one filmed, "YOU". */
export function readTake(file: string) {
  let text: string;
  try {
    text = gunzipSync(readFileSync(`${file}.gz`)).toString();
  } catch {
    text = readFileSync(file, "utf8");
  }
  if (process.env.SWAP)
    text = text.replace(/"(me|p2)"/g, (_, id) =>
      id === "me" ? '"p2"' : '"me"',
    );
  return JSON.parse(text);
}
