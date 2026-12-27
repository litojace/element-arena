/**
 * The demo's new lines, in the three languages it is shown in. Everything
 * else on the pictures is the game's own words (i18n/areas/storymap and
 * story). The real build writes all six.
 */
import { ENGLISH, locale, t, useLanguage } from "../../apps/client/src/i18n";
import { MESSAGES } from "../../apps/client/src/i18n/all";

const EN = {
  "demo.stage": "Stage {stage}",
  "demo.chapter": "Ch. {n}",
  "demo.invite": "Something out there is off-key.",
  "demo.at": "Chapter {n} · Stage {stage}",
  "demo.at.short": "Ch. {n} · Stage {stage}",
  "demo.next": "Chapter {n} is open",
  "demo.next.short": "Ch. {n} is open",
  "demo.done": "All caught up",
  "demo.done.line": "More chapters soon",
  "demo.start": "Start chapter 1",
  "demo.lobby": "To the Lobby",
  "demo.new": "New story mode",
  "demo.first": "Chapter 1 · {title}",
  "demo.skip": "Tap to skip",
  "demo.film.1": "This whole world hums one song.",
  "demo.film.2": "Seven Keepers. Seven notes.",
  "demo.film.3": "Then one note came out wrong.",
  "demo.quip": "Did you hear that? One note's so off-key.",
  "demo.results": "Story: somewhere, a note just went off-key.",
};
type DemoKey = keyof typeof EN;
const VI: Record<DemoKey, string> = {
  "demo.stage": "Màn {stage}",
  "demo.chapter": "Ch. {n}",
  "demo.invite": "Ngoài kia có gì đó lạc nhịp nè.",
  "demo.at": "Chương {n} · Màn {stage}",
  "demo.at.short": "Ch. {n} · Màn {stage}",
  "demo.next": "Chương {n} mở rồi",
  "demo.next.short": "Ch. {n} mở rồi",
  "demo.done": "Xem hết rồi nha",
  "demo.done.line": "Chương mới sắp tới",
  "demo.start": "Vào chương 1",
  "demo.lobby": "Về Sảnh",
  "demo.new": "Chế độ cốt truyện mới",
  "demo.first": "Chương 1 · {title}",
  "demo.skip": "Chạm để bỏ qua",
  "demo.film.1": "Cả thế giới này ngân nga một bài ca.",
  "demo.film.2": "Bảy Thú Giữ Nốt. Bảy nốt nhạc.",
  "demo.film.3": "Rồi một nốt vang lên sai bét.",
  "demo.quip": "Nghe gì hông? Có nốt nào lạc quẻ á.",
  "demo.results": "Cốt truyện: đâu đó có một nốt vừa lạc quẻ.",
};
const ES: Record<DemoKey, string> = {
  "demo.stage": "Etapa {stage}",
  "demo.chapter": "Cap. {n}",
  "demo.invite": "Algo ahí fuera desafina.",
  "demo.at": "Capítulo {n} · Etapa {stage}",
  "demo.at.short": "Cap. {n} · Etapa {stage}",
  "demo.next": "Capítulo {n} abierto",
  "demo.next.short": "Cap. {n} abierto",
  "demo.done": "Vas al día",
  "demo.done.line": "Pronto, más capítulos",
  "demo.start": "Empezar capítulo 1",
  "demo.lobby": "Al vestíbulo",
  "demo.new": "Nuevo modo historia",
  "demo.first": "Capítulo 1 · {title}",
  "demo.skip": "Toca para saltar",
  "demo.film.1": "Todo este mundo tararea una canción.",
  "demo.film.2": "Siete Guardianes. Siete notas.",
  "demo.film.3": "Y entonces una nota salió mal.",
  "demo.quip": "¿Oíste eso? Una nota desafina un montón.",
  "demo.results": "Historia: en algún lugar, una nota desafinó.",
};
const WORDS: Record<string, Record<DemoKey, string>> = {
  en: EN,
  vi: VI,
  es: ES,
};

/** A line of the demo's own, or any of the game's. */
export const say = (key: DemoKey | string, vars?: Record<string, unknown>) =>
  t(key as never, vars as never);

/** Put the demo's lines beside the game's, in the page's language.
 *  `over`: the game's own keys that say something else for a picture. */
export function speakDemo(over: Record<string, string> = {}) {
  const words = WORDS[locale()] ?? EN;
  const english = ENGLISH as Record<string, string>;
  for (const [key, line] of Object.entries(EN)) english[key] ??= line;
  useLanguage({ ...MESSAGES[locale()], ...words, ...over });
}
