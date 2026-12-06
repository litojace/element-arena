/**
 * Where every pet skin's feet end in each view (art units: its box is 100,
 * the ground at y 92), measured from its drawing (pets.spec.ts).
 */
import { PET_SKINS } from "../../../packages/shared/src/pets";
import { PET_VIEWS, petSvg } from "../../../apps/client/src/pets/pet-art";

export async function petFeet(): Promise<string[]> {
  const out: string[] = [];
  const c = document.createElement("canvas");
  c.width = c.height = 400;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  for (const s of PET_SKINS)
    for (const view of PET_VIEWS) {
      const img = new Image();
      img.src =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(petSvg(s, { scope: `feet${out.length}`, view }));
      await img.decode();
      g.clearRect(0, 0, 400, 400);
      g.drawImage(img, 0, 0, 400, 400);
      const d = g.getImageData(0, 0, 400, 400).data;
      let low = -1;
      for (let y = 399; y >= 0 && low < 0; y--)
        for (let x = 0; x < 400; x++)
          if (d[(y * 400 + x) * 4 + 3] > 128) {
            low = y;
            break;
          }
      out.push(`${s.id} ${view} ${(low + 1) / 4}`);
    }
  return out;
}
