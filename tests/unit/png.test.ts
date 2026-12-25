import { describe, expect, it } from "vitest";
import { deflateSync } from "node:zlib";
import { decodePng, encodePng } from "../visual/png";

// The visual tests' PNG reader and writer (tests/visual/png.ts): they read
// screenshots in Node, off the page.
describe("png", () => {
  const picture = {
    width: 3,
    height: 2,
    data: Uint8Array.from([
      255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255, 10, 20, 30, 255, 250, 240,
      230, 128, 0, 0, 0, 0,
    ]),
  };

  it("reads back what it wrote, pixel for pixel", () => {
    expect(decodePng(encodePng(picture))).toEqual(picture);
  });

  it("reads every row filter a screenshot can use", () => {
    // The same grey ramp on each row, stored by filters 0 to 4 (RGB).
    const row = [10, 10, 10, 40, 40, 40, 90, 90, 90];
    const left = (x: number) => (x < 3 ? 0 : row[x - 3]);
    const byte = (v: number) => v & 255;
    const rows = [
      [0, ...row],
      [1, ...row.map((v, x) => byte(v - left(x)))],
      [2, ...row.map(() => 0)],
      [3, ...row.map((v, x) => byte(v - ((left(x) + v) >> 1)))],
      // Paeth: up equals the pixel itself, so it is always the nearest.
      [4, ...row.map(() => 0)],
    ];
    const png = encodePng({ width: 3, height: 5, data: new Uint8Array(60) });
    const chunk = (type: string, body: Buffer) => {
      const head = Buffer.alloc(8);
      head.writeUInt32BE(body.length);
      head.write(type, 4, "ascii");
      return Buffer.concat([head, body, Buffer.alloc(4)]);
    };
    const ihdr = Buffer.from(png.subarray(16, 29));
    ihdr[9] = 2; // RGB
    const file = Buffer.concat([
      png.subarray(0, 8),
      chunk("IHDR", ihdr),
      chunk("IDAT", deflateSync(Buffer.from(rows.flat()))),
      chunk("IEND", Buffer.alloc(0)),
    ]);
    const rgba = [10, 10, 10, 255, 40, 40, 40, 255, 90, 90, 90, 255];
    expect([...decodePng(file).data]).toEqual(rows.flatMap(() => rgba));
  });

  it("says what is wrong with a file it can't read", () => {
    expect(() => decodePng(Buffer.from("not a picture"))).toThrow("not a PNG");
  });
});
