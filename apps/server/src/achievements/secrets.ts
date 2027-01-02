/**
 * The secret achievements: counted and paid like every other, but the app
 * never hears of one before its player finds it (state.ts). So they live
 * here and not in packages/shared, which the app's build takes in
 * (tests/unit/achievements-server.test.ts).
 */
import type {
  AchievementLanguage,
  FoundSecret,
} from "../../../../packages/shared/src/achievements/api.js";
import type { AchievementCard } from "../../../../packages/shared/src/achievements/types.js";

export interface SecretCard extends Omit<AchievementCard, "section"> {
  /**
   * The key of its hint, whose words the app holds. It is sent before the
   * secret is found, so it says nothing by itself ("h4").
   */
  hint: string;
  /** Its name and what it took, in every language. */
  words: Record<AchievementLanguage, FoundSecret["words"]["en"]>;
}

/** h7 was dropped before it shipped, so its key is free. */
export const SECRETS: readonly SecretCard[] = [
  {
    id: "evil-twin-win",
    hint: "h1",
    metric: "mirror-wins",
    steps: [{ at: 1, tier: "common", coins: 20 }],
    words: {
      en: {
        name: "Evil Twin",
        goal: "Win a match against someone playing your own champion",
      },
      vi: {
        name: "Sinh Đôi Xấu Tính",
        goal: "Thắng một trận gặp người chơi cùng tướng với bạn",
      },
      es: {
        name: "Gemelo malvado",
        goal: "Gana a alguien que juega con tu mismo luchador",
      },
      "zh-Hans": { name: "邪恶双胞胎", goal: "战胜一位和你用同一个英雄的玩家" },
      ja: { name: "いじわるな双子", goal: "自分と同じキャラを使う相手に勝つ" },
      ko: {
        name: "못된 쌍둥이",
        goal: "나와 같은 캐릭터를 쓰는 상대에게 승리하기",
      },
    },
  },
  {
    id: "bare-paws-win",
    hint: "h2",
    metric: "wins-with:no-skill",
    steps: [{ at: 1, tier: "rare", coins: 40 }],
    words: {
      en: {
        name: "What Buttons?",
        goal: "Win a match without using a skill. Dashes, orbs and basic attacks are fine",
      },
      vi: {
        name: "Nút Nào Cơ?",
        goal: "Thắng một trận mà không dùng chiêu nào. Lướt, nhặt ngọc và đánh thường vẫn được",
      },
      es: {
        name: "¿Qué botones?",
        goal: "Gana una partida sin usar habilidades. Valen los impulsos, los orbes y los ataques básicos",
      },
      "zh-Hans": {
        name: "什么按钮？",
        goal: "不放任何技能赢下一场。冲刺、接球和普通攻击都可以",
      },
      ja: {
        name: "ボタンってなに？",
        goal: "スキルを一度も使わずに勝つ。ダッシュとオーブと通常攻撃はOK",
      },
      ko: {
        name: "버튼이 뭐예요?",
        goal: "스킬을 한 번도 쓰지 않고 승리하기. 대시, 오브, 기본 공격은 괜찮아요",
      },
    },
  },
  {
    id: "lantern-moth",
    hint: "h3",
    metric: "raid-wins-of:emberwing:lumoth",
    steps: [{ at: 1, tier: "rare", coins: 40 }],
    words: {
      en: { name: "Moth to a Flame", goal: "Beat Lumiwick as Lumoth" },
      vi: { name: "Thiêu Thân", goal: "Hạ Lumiwick bằng Lumoth" },
      es: { name: "Polilla a la luz", goal: "Vence a Lumiwick con Lumoth" },
      "zh-Hans": { name: "飞蛾扑火", goal: "用 Lumoth 击败 Lumiwick" },
      ja: { name: "灯りに誘われて", goal: "Lumoth で Lumiwick を倒す" },
      ko: { name: "불빛에 홀린 나방", goal: "Lumoth로 Lumiwick 처치하기" },
    },
  },
  {
    id: "two-sleepyheads",
    hint: "h4",
    metric: "raid-wins-of:somnara:mossloth",
    steps: [{ at: 1, tier: "rare", coins: 40 }],
    words: {
      en: { name: "Nap Partners", goal: "Beat Snoozaku as Mossloth" },
      vi: { name: "Hội Ngủ Trưa", goal: "Hạ Snoozaku bằng Mossloth" },
      es: { name: "Socios de siesta", goal: "Vence a Snoozaku con Mossloth" },
      "zh-Hans": { name: "午睡搭子", goal: "用 Mossloth 击败 Snoozaku" },
      ja: { name: "お昼寝仲間", goal: "Mossloth で Snoozaku を倒す" },
      ko: { name: "낮잠 친구", goal: "Mossloth로 Snoozaku 처치하기" },
    },
  },
  {
    id: "ink-on-ink",
    hint: "h5",
    metric: "raid-wins-of:gloomshade:shadopus",
    steps: [{ at: 1, tier: "common", coins: 20 }],
    words: {
      en: { name: "Ink vs. Ink", goal: "Beat Inkpurr as Shadopus" },
      vi: { name: "Mực Đấu Mực", goal: "Hạ Inkpurr bằng Shadopus" },
      es: { name: "Tinta contra tinta", goal: "Vence a Inkpurr con Shadopus" },
      "zh-Hans": { name: "以墨对墨", goal: "用 Shadopus 击败 Inkpurr" },
      ja: { name: "墨 vs 墨", goal: "Shadopus で Inkpurr を倒す" },
      ko: { name: "먹물 대 먹물", goal: "Shadopus로 Inkpurr 처치하기" },
    },
  },
  {
    id: "cold-home-win",
    hint: "h6",
    metric: "wins-as-on:glacelle:frostbite-lake",
    steps: [{ at: 1, tier: "common", coins: 20 }],
    words: {
      en: { name: "Home Ice", goal: "Win on Frostbite Lake as Glacelle" },
      vi: {
        name: "Sân Nhà Lạnh Teo",
        goal: "Thắng ở Hồ Băng Giá bằng Glacelle",
      },
      es: { name: "Hielo de casa", goal: "Gana en Lago Escarcha con Glacelle" },
      "zh-Hans": { name: "冰上主场", goal: "用 Glacelle 在冰霜湖获胜" },
      ja: { name: "氷のホーム", goal: "Glacelle で「凍てつく湖」で勝つ" },
      ko: { name: "얼음 홈구장", goal: "Glacelle로 얼음 호수에서 승리하기" },
    },
  },
  {
    id: "copycat-crew",
    hint: "h8",
    metric: "raid-one-champion",
    steps: [{ at: 1, tier: "rare", coins: 40 }],
    words: {
      en: {
        name: "Seeing Double",
        goal: "Clear a raid with a party of two or more, everyone on the same champion",
      },
      vi: {
        name: "Hoa Mắt Rồi",
        goal: "Qua một raid khi cả đội, từ hai người, chơi cùng một tướng",
      },
      es: {
        name: "Veo doble",
        goal: "Supera una raid en grupo, de dos o más, todos con el mismo luchador",
      },
      "zh-Hans": {
        name: "眼花了吧",
        goal: "两人以上组队通关团本，全队用同一个英雄",
      },
      ja: {
        name: "見まちがい？",
        goal: "2人以上のパーティー全員が同じキャラでレイドをクリア",
      },
      ko: {
        name: "헛것이 보여",
        goal: "둘 이상인 파티 전원이 같은 캐릭터로 레이드 클리어하기",
      },
    },
  },
  {
    id: "same-fish-again",
    hint: "h9",
    metric: "fish-most",
    steps: [{ at: 10, tier: "common", coins: 20 }],
    words: {
      en: {
        name: "Not You Again",
        goal: "Catch the same kind of fish 10 times",
      },
      vi: { name: "Lại Là Bạn À", goal: "Câu được cùng một loại cá 10 lần" },
      es: {
        name: "¿Otra vez tú?",
        goal: "Pesca 10 veces el mismo tipo de pez",
      },
      "zh-Hans": { name: "怎么又是你", goal: "钓到同一种鱼 10 次" },
      ja: { name: "またキミか", goal: "同じ種類の魚を10回釣る" },
      ko: { name: "또 너야?", goal: "같은 물고기를 10번 낚기" },
    },
  },
  {
    id: "odd-sparkle",
    hint: "h10",
    metric: "lucky-orbs",
    steps: [{ at: 1, tier: "common", coins: 20 }],
    words: {
      en: { name: "Lucky Find", goal: "Pick up a lucky orb in the Plaza" },
      vi: {
        name: "Nhặt Được Vía May",
        goal: "Nhặt một ngọc xu may mắn ở Plaza",
      },
      es: {
        name: "Hallazgo con suerte",
        goal: "Recoge un Orbe de moneda de la suerte en la Plaza",
      },
      "zh-Hans": { name: "捡到好运", goal: "在广场接到一颗幸运金币球" },
      ja: {
        name: "ラッキーな拾いもの",
        goal: "プラザでラッキーコインオーブを拾う",
      },
      ko: { name: "행운을 주웠다", goal: "광장에서 행운의 코인 오브 줍기" },
    },
  },
];
