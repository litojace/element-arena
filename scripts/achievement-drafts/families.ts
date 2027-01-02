import type {
  AchievementCard,
  AchievementSection,
} from "../../packages/shared/src/achievements/types";
import type { RaidBossId } from "../../packages/shared/src/raid-roster";
import type { CharacterId } from "../../packages/shared/src/index";
import { fighterPortrait } from "../../apps/client/src/fighter-art";
import { RAID_PORTRAIT } from "../../apps/client/src/raid-splash-art";
import { sectionSign } from "./medals";
import type { DraftLang } from "./words";

/** Cards of one kind, one a champion, court or boss: a single row that opens. */
export interface Family {
  id: string;
  section: AchievementSection;
  name: Record<DraftLang, string>;
  goal: Record<DraftLang, string>;
  /** The face of one of its cards. */
  face(what: string): string;
}
export const FAMILIES: readonly Family[] = [
  {
    id: "signature",
    section: "champions",
    name: {
      en: "Signature moves",
      vi: "Tuyệt kỹ riêng",
      es: "Combos de la casa",
    },
    goal: {
      en: "One combo and one funny title for each champion",
      vi: "Mỗi tướng một combo, một danh hiệu vui",
      es: "Un combo y un título divertido por luchador",
    },
    face: (id) => fighterPortrait(id as CharacterId),
  },
  {
    id: "court",
    section: "courts",
    name: { en: "Home courts", vi: "Sân nhà", es: "En casa" },
    goal: {
      en: "Win 3 matches on each court, bots count",
      vi: "Thắng 3 trận ở mỗi sân, tính cả bot",
      es: "Gana 3 partidas en cada arena, cuentan los bots",
    },
    face: () => sectionSign("courts"),
  },
  {
    id: "trick",
    section: "raids",
    name: { en: "Boss tricks", vi: "Bắt bài boss", es: "Trucos de jefe" },
    goal: {
      en: "Each boss has one trick. Learn all seven",
      vi: "Boss nào cũng có một chiêu, học đủ bảy",
      es: "Cada jefe tiene su truco. Aprende los siete",
    },
    face: (id) => `<img src="${RAID_PORTRAIT[id as RaidBossId]}" alt="">`,
  },
];
export const familyOf = (card: AchievementCard) =>
  FAMILIES.find((f) => card.id.startsWith(`${f.id}-`));
/** Whom or where a family's card is about: "signature-voltkit" → voltkit. */
export const aboutOf = (card: AchievementCard, f: Family) =>
  card.id.slice(f.id.length + 1);
