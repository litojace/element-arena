import type Phaser from "phaser";

/**
 * Hold `key`'s picture at half its size, a quarter of the memory. Its frames
 * and everything drawn with it stay where and as large as they were: the
 * texture still says its full size, only its pixels are fewer.
 */
export function halveTexture(
  textures: Phaser.Textures.TextureManager,
  key: string,
) {
  const source = textures.get(key).source[0];
  const full = source.image as HTMLCanvasElement;
  const half = document.createElement("canvas");
  half.width = Math.ceil(source.width / 2);
  half.height = Math.ceil(source.height / 2);
  const c = half.getContext("2d");
  if (!c)
    throw new Error(`no canvas to halve ${key} on (${half.width} px wide)`);
  c.imageSmoothingQuality = "high";
  c.drawImage(full, 0, 0, half.width, half.height);
  if (source.glTexture)
    (source.renderer as Phaser.Renderer.WebGL.WebGLRenderer).deleteTexture(
      source.glTexture,
    );
  source.source = source.image = half;
  source.init(textures.game);
}
