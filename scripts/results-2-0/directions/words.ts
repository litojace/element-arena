/**
 * The pictures' words in Vietnamese and Spanish: the game's own lines where
 * it has them (i18n/areas), so the lengths are the real ones.
 */
import type { View } from "./views";

export type Lang = "en" | "vi" | "es";
/** The few words every end shares. */
export interface Shared {
  you: string;
  details: string;
}
type Words = Pick<View, "title" | "line" | "next" | "leave"> & {
  word: string;
  place: string;
  labels: string[];
  main: string;
  note: string;
};

const SHARED: Record<Lang, Shared> = {
  en: { you: "You", details: "Details" },
  vi: { you: "Bạn", details: "Chi tiết" },
  es: { you: "Tú", details: "Detalles" },
};
const WORDS: Record<Exclude<Lang, "en">, Record<string, Words>> = {
  vi: {
    "duel-win": {
      word: "Đấu 1v1",
      place: "Võ Đường Trúc",
      title: "Chiến thắng!",
      line: "3 – 1 trước Kai",
      labels: ["Xu", "Lv 18", "Flare III"],
      next: "Còn 14 điểm nữa là lên Flare II",
      main: "Đấu lại",
      note: "0/2 muốn đấu lại",
      leave: "Sảnh",
    },
    "raid-four": {
      word: "Raid Boss",
      place: "4 người",
      title: "Đã hạ Cragmuff!",
      line: "1:44 bên nhau · 13.515 sát thương",
      labels: ["Trận thắng đầu tiên với bạn bè hôm nay!", "Lv 18"],
      main: "Đánh lại",
      note: "0/4 sẵn sàng",
      leave: "Menu",
    },
  },
  es: {
    "duel-win": {
      word: "Duelo 1v1",
      place: "Dojo de Bambú",
      title: "¡Victoria!",
      line: "3 – 1 contra Kai",
      labels: ["Monedas", "Nv 18", "Flare III"],
      next: "A 14 puntos de Flare II",
      main: "Revancha",
      note: "0/2 listos",
      leave: "Lobby",
    },
    "raid-four": {
      word: "Raid de jefe",
      place: "4 jugadores",
      title: "¡Venciste a Cragmuff!",
      line: "1:44 en equipo · 13.515 de daño",
      labels: ["¡Tu primera victoria con un amigo hoy!", "Nv 18"],
      main: "Repetir",
      note: "0/4 listos",
      leave: "Menú",
    },
  },
};

/** `view` in `lang`, and the words it shares with every other end. */
export function inLanguage(view: View, lang: Lang): [View, Shared] {
  if (lang === "en") return [view, SHARED.en];
  const w = WORDS[lang][view.end];
  if (!w) throw new Error(`no ${lang} words for the end ${view.end}`);
  return [
    {
      ...view,
      mode: { ...view.mode, word: w.word, place: w.place },
      title: w.title,
      line: w.line,
      next: w.next,
      leave: w.leave,
      rewards: view.rewards.map((r, i) => ({ ...r, label: w.labels[i] })),
      main: { ...view.main, label: w.main, note: w.note },
    },
    SHARED[lang],
  ];
}
