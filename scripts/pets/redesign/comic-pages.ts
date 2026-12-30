// Every story page with a villager on it, and what each has, stands on or may
// touch there (by its spots: look at the page to know).
//   npx tsx scripts/pets/redesign/comic-pages.ts
import { contactsOn, VILLAGER_PAGES } from "./villager-pages";

for (const p of VILLAGER_PAGES)
  console.log(
    `${p.comic.id} ${p.number} ${p.page.id} (${p.villagers.join(", ")}): ${contactsOn(p).join("; ") || "alone"}`,
  );
const comics = new Set(VILLAGER_PAGES.map((p) => p.comic.id));
console.log(`${VILLAGER_PAGES.length} pages in ${comics.size} comics`);
