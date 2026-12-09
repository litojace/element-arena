/**
 * PNG writing for the store art: the App Store's RGB files with no alpha
 * channel, and the skill effects' pictures with theirs.
 */
import { deflateSync } from "node:zlib";
import { decodePng } from "../../tests/visual/png";

const CRC = new Int32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});
function crc32(buf: Buffer) {
  let c = -1;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}
function chunk(type: string, data: Buffer) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
/** 8-bit pixels, 3 (RGB, colour type 2) or 4 (RGBA, type 6) a pixel. */
export function encodePng(
  width: number,
  height: number,
  pixels: Uint8Array,
  channels: 3 | 4,
) {
  const stride = width * channels;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++)
    raw.set(
      pixels.subarray(y * stride, (y + 1) * stride),
      y * (stride + 1) + 1,
    );
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = channels === 3 ? 2 : 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
type Decoded = { width: number; height: number; data: Uint8Array };
/** A screenshot (RGB or RGBA) as RGBA pixels. */
function rgba(png: Buffer): Decoded {
  const d = decodePng(png) as Decoded & { channels?: number };
  const n = d.width * d.height;
  if (d.data.length === n * 4) return d;
  const out = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    out[i * 4] = d.data[i * 3];
    out[i * 4 + 1] = d.data[i * 3 + 1];
    out[i * 4 + 2] = d.data[i * 3 + 2];
    out[i * 4 + 3] = 255;
  }
  return { width: d.width, height: d.height, data: out };
}
/** Playwright's screenshot to an 8-bit RGB PNG (colour type 2). */
export function toRgbPng(shot: Buffer) {
  const { width, height, data } = rgba(shot);
  const rgb = new Uint8Array(width * height * 3);
  for (let i = 0; i < width * height; i++) {
    rgb[i * 3] = data[i * 4];
    rgb[i * 3 + 1] = data[i * 4 + 1];
    rgb[i * 3 + 2] = data[i * 4 + 2];
  }
  return encodePng(width, height, rgb, 3);
}
/**
 * Light drawn on black to a picture with transparency: each pixel's
 * brightest channel is its cover, and its colour is brought back up to
 * full strength (the effect added onto black, undone). Cropped to what
 * shows; returns where the crop sits in the shot.
 */
export function lightToRgba(shot: Buffer, floor = 6) {
  const { width, height, data } = rgba(shot);
  let x0 = width,
    y0 = height,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (Math.max(data[i], data[i + 1], data[i + 2]) > floor) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  if (x1 < 0) return null;
  const w = x1 - x0 + 1,
    h = y1 - y0 + 1;
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = ((y + y0) * width + x + x0) * 4;
      const o = (y * w + x) * 4;
      const r = data[i],
        g = data[i + 1],
        b = data[i + 2];
      const a = Math.max(r, g, b);
      if (a <= floor) continue;
      out[o] = Math.min(255, Math.round((r * 255) / a));
      out[o + 1] = Math.min(255, Math.round((g * 255) / a));
      out[o + 2] = Math.min(255, Math.round((b * 255) / a));
      out[o + 3] = a;
    }
  return { png: encodePng(w, h, out, 4), x: x0, y: y0, w, h };
}
