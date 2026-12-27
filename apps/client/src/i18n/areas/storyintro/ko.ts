/** Korean: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { storyintro } from "./en";

const lines: Lines<typeof storyintro> = {
  "storyintro.card.chapter": "{n}장",
  "storyintro.card.stage": "{chapter}-{n}",
  "storyintro.card.at": "{n}장 · 스테이지 {stage}",
  "storyintro.card.stars": "별 {won}/{of}개",
  "storyintro.card.invite": "어디선가 음 하나가 어긋났어요.",
  "storyintro.card.next": "{n}장이 열렸어요",
  "storyintro.card.done": "다 봤어요!",
  "storyintro.card.done.line": "새로운 장도 곧 공개",
  "storyintro.results": "방금 어디선가 음 하나가 어긋났어요.",
  "storyintro.quip": "방금 들었어? 음 하나가 어긋났어.",
  "storyintro.film.world": "온 세상이 같은 노래를 흥얼거려요.",
  "storyintro.film.seven": "일곱 키퍼. 일곱 음.",
  "storyintro.film.wrong": "그런데 음 하나가 틀려 버렸어요.",
  "storyintro.skip": "탭해서 건너뛰기",
  "storyintro.kicker": "새로운 스토리 모드",
  "storyintro.first": "1장 · {title}",
  "storyintro.start": "1장 시작하기",
  "storyintro.lobby": "로비로",
};
export default lines;
