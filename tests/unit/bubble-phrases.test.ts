import { expect, it } from "vitest";
import {
  bubbleMarkup,
  bubblePhrases,
} from "../../apps/client/src/lobby/bubble-phrases";
import { MESSAGES } from "../../apps/client/src/i18n/all";

it("cuts a line after each clause, its marks kept with the words before", () => {
  expect(bubblePhrases("关键时刻模式：加载中。零食：已就位。")).toEqual([
    "关键时刻模式：加载中。",
    "零食：已就位。",
  ]);
  expect(bubblePhrases("嗯？…我也是。")).toEqual(["嗯？…", "我也是。"]);
  expect(bubblePhrases("앗, 안녕하세요! 안 졸았어요, 진짜로.")).toEqual([
    "앗,",
    " ",
    "안녕하세요!",
    " ",
    "안 졸았어요,",
    " ",
    "진짜로.",
  ]);
  expect(bubblePhrases("Up 3.5 points")).toEqual(["Up 3.5 points"]);
});

it("loses nothing of any line a fighter says, in every language", () => {
  for (const words of Object.values(MESSAGES))
    for (const [key, line] of Object.entries(words))
      if (key.startsWith("quips."))
        expect(bubblePhrases(line).join(""), key).toBe(line);
});

it("escapes the words it marks up", () => {
  expect(bubbleMarkup("<b>, hi")).toBe(
    '<span><span class="lobby-phrase">&lt;b&gt;,</span> <span class="lobby-phrase">hi</span></span>',
  );
});
