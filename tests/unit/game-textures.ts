import { vi } from "vitest";

/** A game's textures: each gets a texture of its own on the graphics card. */
export function gameTextures() {
  const list = new Map<string, any>();
  return {
    list,
    addImage: vi.fn((key: string, image: any) =>
      list.set(key, { source: [{ glTexture: { of: image } }] }),
    ),
    exists: (key: string) => list.has(key),
    get: (key: string) => list.get(key),
  } as any;
}
