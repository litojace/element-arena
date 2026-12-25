import { CHARACTERS, type CharacterId } from "@arena/shared";
import { afterEach, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { profilePartOrder } from "../../apps/client/src/creature-profile";

const IDS = Object.keys(CHARACTERS) as CharacterId[];
afterEach(() => IDS.forEach((id) => useRedesign(id, null)));

// The owner, 25 Dec: Cindrake's far horn was painted over the flames on its
// forehead.
it.each(IDS)(
  "%s: side on, its far ear or horn lies under all that is nearer",
  (id) => {
    useRedesign(id, POLISHED[id]!);
    for (const dir of ["left", "right"] as const) {
      const order = profilePartOrder(dir, id);
      for (const nearer of ["head", "flame", "hat", "ears"] as const)
        expect(order.indexOf("earFar"), `${dir}: ${nearer}`).toBeLessThan(
          order.indexOf(nearer),
        );
    }
  },
);
