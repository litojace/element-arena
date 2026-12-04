/**
 * What a pet's power is worth in a fight (docs/pets.md): bots play every
 * pairing of champions, one side with a powered pet and the other with
 * none, sides and pet swapped so every champion carries it as often as it
 * faces it. The pet side's win share is the pet's edge (50% = none).
 *
 *   npx tsx scripts/balance/pet-edge.ts <sproutling|quillpup|shellkin|none> <shard> <shards> <games> <expert|hard|normal|easy> <out.json>
 *
 * "none" plays the same matches with no pet, for the noise floor.
 * PET_MIRROR=1 gives the other side a pet of the same species too, in its
 * own look, as a bot brings one against a person's (Arena.syncBotPets):
 * what a pet is worth against bots now.
 * RR_SEED and RR_ONLY work as in round-robin.ts. PET_TUNE='{"chance":0.1}'
 * tries other numbers for the pet's power before changing pets.ts.
 */
import { writeFileSync } from "node:fs";
import {
  FIGHTER_IDS,
  isPetSpecies,
  PETS,
  PET_POWERS,
  botPetLoadout,
  type PetSpecies,
} from "../../packages/shared/src/index.ts";
import { Arena } from "../../apps/server/src/simulation.ts";
import { BotBrain, type BotLevel } from "../../apps/server/src/bot.ts";

const [species, shard, shards, games, level, out] = [
  process.argv[2],
  +process.argv[3],
  +process.argv[4],
  +process.argv[5],
  process.argv[6] as BotLevel,
  process.argv[7],
];
if (species !== "none" && !isPetSpecies(species))
  throw new Error(`unknown pet ${species}`);
const pet = species === "none" ? null : (species as PetSpecies);
if (pet && process.env.PET_TUNE)
  Object.assign(PET_POWERS[PETS[pet].power], JSON.parse(process.env.PET_TUNE));

const ids: string[] = [...FIGHTER_IDS];
const only = process.env.RR_ONLY?.split(",");
/** [pet side's champion, other champion, pet side won (null: unfinished), pet powers that went off] */
const rows: [string, string, boolean | null, number][] = [];
let k = 0,
  played = 0;
for (let i = 0; i < ids.length; i++)
  for (let j = i + 1; j < ids.length; j++, k++) {
    if (only && !only.includes(ids[i]) && !only.includes(ids[j])) continue;
    if (played++ % shards !== shard) continue;
    for (let g = 0; g < games; g++) {
      // Alternate spawn sides, and which champion has the pet.
      const [a, b] = g % 2 ? [ids[j], ids[i]] : [ids[i], ids[j]];
      const petOnA = Math.floor(g / 2) % 2 === 0;
      const seed = +(process.env.RR_SEED ?? 5000) + k * 97 + g;
      const arena = new Arena(`balance${seed}`);
      const A = arena.add("A", "A", a as never);
      const B = arena.add("B", "B", b as never);
      const holder = petOnA ? A : B;
      if (pet)
        holder.pet = { species: pet, skin: `pet-${pet}-classic`, power: true };
      if (pet && process.env.PET_MIRROR)
        (petOnA ? B : A).pet = botPetLoadout(pet, "bot", holder.pet!.skin);
      arena.bots.set("A", new BotBrain("A", level, seed));
      arena.bots.set("B", new BotBrain("B", level, seed * 7 + 3));
      arena.start();
      arena.acknowledgeInstructions("A");
      let powers = 0,
        seen = 0;
      for (let t = 0; t < 30 * 60 * 12 && arena.phase !== "finished"; t++) {
        arena.tick();
        for (const e of arena.events)
          if (e.id > seen) {
            seen = e.id;
            if (e.kind === "pet") powers++;
          }
      }
      const won =
        arena.phase === "finished" ? arena.winner === holder.id : null;
      rows.push([holder.character, (petOnA ? B : A).character, won, powers]);
    }
  }
writeFileSync(out, JSON.stringify(rows));
