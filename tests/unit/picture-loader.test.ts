import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DECODES_AT_ONCE,
  pictureLoader,
} from "../../apps/client/src/plaza/picture-loader";
import { plazaPaintReady } from "../../apps/client/src/plaza/plaza-painted";
import manifest from "../../apps/client/src/plaza/painted/manifest.json";

/*
 * The Plaza's painted pictures (about 270) load behind the Lobby. All of
 * them used to be decoded at once, and a picture whose decode() was refused
 * was dropped although it had loaded (#1525's shard 27, 21 Dec: another
 * picture's decode() was refused as they began).
 */
let decoding = 0;
let most = 0;
let decoded = 0;
let refuse: (url: string) => boolean = () => false;

class FakeImage {
  onload?: () => void;
  onerror?: () => void;
  complete = true;
  naturalWidth = 64;
  private url = "";
  set src(url: string) {
    this.url = url;
    setTimeout(() => (url.includes("gone") ? this.onerror : this.onload)?.());
  }
  get src() {
    return this.url;
  }
  async decode() {
    most = Math.max(most, ++decoding);
    await new Promise((r) => setTimeout(r, 1));
    decoding--;
    decoded++;
    if (refuse(this.url)) throw new Error("EncodingError");
  }
}

const start = () => {
  decoding = most = decoded = 0;
  refuse = () => false;
  vi.stubGlobal("Image", FakeImage);
};
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const urls = Array.from({ length: 40 }, (_, i) => `p${i}.webp`);

describe("the Plaza's picture loader", () => {
  it("decodes only a few at a time, and all of them", async () => {
    start();
    const got = await Promise.all(urls.map(pictureLoader(4)));
    expect(got.every(Boolean)).toBe(true);
    expect(most).toBe(4);
  });

  it("keeps a picture that loaded when its decode is refused", async () => {
    start();
    refuse = (url) => url !== "p0.webp";
    const got = await Promise.all(urls.map(pictureLoader(4)));
    expect(got.map((img) => img?.src)).toEqual(urls);
  });

  it("gives null, and says which, when a file can't be loaded", async () => {
    start();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const load = pictureLoader(1);
    const got = await Promise.all(["gone.webp", "p1.webp"].map(load));
    expect(got[0]).toBeNull();
    expect(got[1]?.src).toBe("p1.webp");
    expect(warn.mock.calls.join()).toContain("gone.webp");
  });
});

describe("the Plaza's painted pictures as they load", () => {
  it("are all decoded, never more than a few at a time", async () => {
    start();
    await plazaPaintReady();
    // The ground, the map's pictures and every sprite.
    const all =
      1 +
      Object.keys(manifest.maps).length +
      Object.keys(manifest.sprites).length;
    expect(decoded).toBe(all);
    expect(most).toBeLessThanOrEqual(DECODES_AT_ONCE);
  });
});
