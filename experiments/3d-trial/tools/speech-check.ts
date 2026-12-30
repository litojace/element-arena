// Do his lips fit his lines? Every letter of a line comes out, and the sounds are the ones written.
//   npx tsx tools/speech-check.ts
import { CHAT, LINES } from "../page/src/talk/lines";
import { spell } from "../page/src/talk/spell";

let failed = 0;
const say = (what: string, ok: boolean, seen: unknown) => (console.log(ok ? "ok  " : "FAIL", what, seen), (failed += ok ? 0 : 1));
const sounds = (words: string) => spell(words).map((b) => b.sound ?? "-").join(" ");

const other = ["Đứng yên đó! Tớ sạc đầy pin rồi nè.", "¡Cuidado! El niño eléctrico.", "闪电小松鼠来啦！", "ビリビリするよ！", "찌릿찌릿!"];
for (const words of [...Object.values(LINES), ...CHAT].map((l) => l.words).concat(other)) {
  const beats = spell(words),
    letters = beats.reduce((n, b) => n + b.letters, 0),
    seconds = beats.reduce((n, b) => n + b.seconds, 0);
  say(words, letters === [...words].length && seconds > 0.6 && seconds < 5.5, `${letters} letters, ${seconds.toFixed(1)} s`);
}
say("m and p close his lips", sounds("map") === "shut ah shut", sounds("map"));
say("an accent changes no sound", sounds("mẹ") === sounds("me"), sounds("mẹ"));
say("a full stop is a rest", sounds("a. a") === "ah - - ah", sounds("a. a"));
process.exit(failed ? 1 : 0);
