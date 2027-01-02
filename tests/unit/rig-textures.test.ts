import { describe, expect, it } from "vitest";
import { artWidths, rigAssets } from "../../apps/client/src/animation/assets";
import {
  loadRigTextures,
  setRigTextureScale,
  keepMirroredInPlace,
  setResolution,
  showTexture,
  turnLike,
  textureResolution,
} from "../../apps/client/src/animation/rig-textures";

// The menu previews rasterize a fighter's parts bigger than their art so a
// large, sharp canvas shows detail (shop-preview.ts); battles keep 1×.
/** The opening tag of a base64 SVG data URL. */
const openTag = (url: string) =>
  atob(url.slice(url.indexOf(",") + 1)).match(/<svg[^>]*>/)![0];
/** The size an SVG's own text gives it (width="Npx" height="Npx"). */
const sizeIn = (url: string) => {
  const px = (name: string) =>
    Number(openTag(url).match(new RegExp(`\\s${name}="([\\d.]+)px"`))![1]);
  return { width: px("width"), height: px("height") };
};
const scene = (have: string[] = []) => {
  const loaded: {
    key: string;
    width: number;
    height: number;
    /** Given a size, Phaser's loader parses the whole SVG to set it. */
    parsed: boolean;
    url: string;
  }[] = [];
  return {
    loaded,
    textures: { exists: (key: string) => have.includes(key) },
    load: {
      svg: (
        key: string,
        url: string,
        size?: { width: number; height: number },
      ) => loaded.push({ key, url, parsed: !!size, ...(size ?? sizeIn(url)) }),
    },
  } as never as Phaser.Scene & { loaded: typeof loaded };
};

describe("sharper rig textures for the previews", () => {
  const assets = rigAssets("voltkit", null, ["down"]);
  const head = assets.find((a) => a.key.endsWith("down-head"))!;

  it("loads at art size by default, and at the scene's scale when set", () => {
    const battle = scene();
    loadRigTextures(battle, [head]);
    expect(battle.loaded[0]).toMatchObject({
      width: Math.round(head.width),
      height: Math.round(head.height),
    });
    const preview = scene();
    setRigTextureScale(preview, 3);
    loadRigTextures(preview, [head]);
    expect(preview.loaded[0]).toMatchObject({
      width: Math.round(head.width * 3),
      height: Math.round(head.height * 3),
    });
  });

  it("skips textures already loaded, and never scales below 1", () => {
    const s = scene([head.key]);
    setRigTextureScale(s, 0.5);
    loadRigTextures(s, assets);
    expect(s.loaded.map((l) => l.key)).not.toContain(head.key);
    const body = assets.find((a) => a.key.endsWith("down-body"))!;
    expect(s.loaded.find((l) => l.key === body.key)!.width).toBe(
      Math.round(body.width),
    );
  });

  it("sizes a part in its own SVG text, so Phaser's loader doesn't parse it", () => {
    const preview = scene();
    setRigTextureScale(preview, 3);
    loadRigTextures(preview, assets);
    expect(preview.loaded.length).toBe(assets.length);
    for (const l of preview.loaded) {
      expect(l.parsed, l.key).toBe(false);
      // A viewBox (its own, or one from its width and height), then the size.
      expect(openTag(l.url), l.key).toMatch(/\sviewBox="/);
      expect(openTag(l.url).match(/\swidth="/g), l.key).toHaveLength(1);
    }
    // A part that isn't a base64 SVG is sized by Phaser, as before.
    const other = scene();
    loadRigTextures(other, [{ ...head, url: "/art/head.svg" }]);
    expect(other.loaded[0]).toMatchObject({
      parsed: true,
      width: Math.round(head.width),
    });
  });

  it("reads a texture's resolution from its raster and its art's width", () => {
    expect(artWidths.get(head.key)).toBe(head.width);
    expect(textureResolution(head.key, Math.round(head.width * 3))).toBeCloseTo(
      3,
      1,
    );
    // A battle texture: its art's width, give or take a rounded pixel.
    expect(textureResolution(head.key, Math.round(head.width) - 1)).toBe(1);
    expect(textureResolution(head.key, Math.round(head.width))).toBe(1);
    // Anything that isn't a rig part.
    expect(textureResolution("not-a-rig-part", 500)).toBe(1);
  });
});

describe("a mirrored part (a raised left arm is the right one mirrored)", () => {
  const ART = 114;
  /** An image of it from a texture `resolution` times its art's size. */
  const imageAt = (resolution: number) => {
    const image = {
      originX: 0,
      originY: 0,
      flipX: false,
      frame: { realWidth: ART * resolution, source: { resolution } },
      setTexture: () => image,
      setFlipX: (on: boolean) => ((image.flipX = on), image),
      setOrigin: (x: number, y: number) => (
        (image.originX = x),
        (image.originY = y),
        image
      ),
    };
    return image;
  };
  /** Its left and right edge from its joint, as Phaser draws it. */
  const edgesOf = (image: ReturnType<typeof imageAt>) => {
    // CanvasRenderer.batchSprite: the frame drawn from x, flipped about 0.
    const joint = image.originX * ART;
    const x = -joint + (image.flipX ? -image.frame.realWidth + joint * 2 : 0);
    return image.flipX ? [-(x + ART), -x] : [x, x + ART];
  };
  const edges = (resolution: number, origin: number, flipX: boolean) => {
    const image = imageAt(resolution);
    showTexture(image as never, "arm", [origin, 0.7], flipX);
    return edgesOf(image);
  };

  it.each([1, 1.5, 3])(
    "covers the same box as an unmirrored one, with textures %s times as sharp",
    (resolution) => {
      const plain = edges(resolution, 0.44, false);
      const mirrored = edges(resolution, 0.44, true);
      expect(mirrored[0]).toBeCloseTo(plain[0]);
      expect(mirrored[1]).toBeCloseTo(plain[1]);
    },
  );

  // Owner, 31 Dec: in a comic the glow of a costume's spear lay over an
  // empty field. The comic had shrunk the arm's texture, not its light's.
  it.each([true, false])(
    "keeps its light on it, each at its own sharpness (mirrored: %s)",
    (flipX) => {
      const part = imageAt(1.75),
        light = imageAt(6);
      showTexture(part as never, "arm", [0.09, 0.7], flipX);
      turnLike(light as never, part as never);
      expect(light.flipX).toBe(flipX);
      expect(light.originY).toBe(part.originY);
      const [left, right] = edgesOf(part);
      expect(edgesOf(light)[0]).toBeCloseTo(left);
      expect(edgesOf(light)[1]).toBeCloseTo(right);
    },
  );

  // 2 Jan 2027: ears lay beside the head once the window had grown.
  it("stays where it is as its texture is swapped for a finer or a coarser one", () => {
    type Heard = (...told: unknown[]) => void;
    const heard = new Map<string, Heard>();
    const manager = {
      on: (event: string, fn: Heard) => void heard.set(event, fn),
      off: (event: string) => void heard.delete(event),
      emit: (event: string, ...told: unknown[]) => heard.get(event)?.(...told),
    };
    const [mirrored, plain, other] = [true, false, true].map((flipX) => {
      const image = imageAt(3);
      showTexture(image as never, "arm", [0.44, 0.7], flipX);
      const source = image.frame.source;
      return Object.assign(image, { texture: { source: [source], manager } });
    });
    plain.frame = mirrored.frame;
    plain.texture = mirrored.texture;
    const before = [mirrored, plain, other].map(edgesOf);
    const list = [{ list: [mirrored, plain] }, other];
    const stop = keepMirroredInPlace({
      textures: manager,
      children: { list },
    } as never);
    for (const resolution of [1.3, 6]) {
      mirrored.frame.realWidth = ART * resolution;
      setResolution(mirrored.texture as never, resolution);
      [mirrored, plain, other].forEach((image, i) => {
        expect(edgesOf(image)[0]).toBeCloseTo(before[i][0]);
        expect(edgesOf(image)[1]).toBeCloseTo(before[i][1]);
      });
    }
    stop();
    expect(heard.size).toBe(0);
  });
});
