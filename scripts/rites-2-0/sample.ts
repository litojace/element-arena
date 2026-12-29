/**
 * Runs in the page: puts a proposed look on the open screen, before the game
 * itself draws it. Its words are the sample's own, in Vietnamese; the game's
 * go through t() once a look is chosen.
 */
import { RITE_BY_ID } from "../../packages/shared/src/index";
import type { RaidRite } from "../../packages/shared/src/raid";
import { riteChange } from "../../apps/client/src/rite-change";
import {
  RITE_EFFECTS,
  riteAbility,
  riteEffect,
  riteEffectLabel,
} from "../../apps/client/src/rite-icons";
import { riteName as raidRiteName } from "../../apps/client/src/raid-words";
import {
  skillName,
  riteName,
  riteText,
} from "../../apps/client/src/skill-words";
import { raidRiteTile } from "../../apps/client/src/skill-things/raid-rites";
import { skillTile } from "../../apps/client/src/skill-things/tile";
import { choiceCards } from "../../apps/client/src/ui/choice-card";
import "../../apps/client/src/themes/poster/choice-card.css";
import "./sample.css";

export type Direction = "a" | "b";
const number = new Intl.NumberFormat("vi", { maximumFractionDigits: 1 });

const RAID_WORDS: Partial<Record<RaidRite, string>> = {
  shelter: "Lướt để lại vòng che: đội ở gần bớt <b>25%</b> sát thương, 3 giây.",
  sharing: "Nhặt năng lượng: bạn ở gần cũng được <b>+12</b> năng lượng.",
  core: "Đánh trúng lõi lộ: <b>+8</b> sát thương, mỗi giây một lần.",
  rescue: "Cứu bạn nhanh hơn <b>35%</b>, dậy có thêm <b>15%</b> máu.",
  courage: "Còn dưới nửa máu: <b>+20%</b> sát thương.",
  mending: "Dùng Tuyệt chiêu: đội ở gần hồi <b>12%</b> máu.",
};

const screen = (
  kicker: string,
  title: string,
  seconds: number,
  cards: string,
  foot: string,
) =>
  `<div class="rites-screen" role="dialog"><header class="rites-head"><div class="rites-lead"><span class="rites-kicker">${kicker}</span><h2 class="rites-title">${title}</h2></div><span class="raid-choice-timer"><span class="live-number">${seconds}</span><span class="live-unit">giây</span></span></header>${cards}<footer class="rites-foot">${foot}</footer></div>`;

function dressPvp(overlay: HTMLElement, look: Direction) {
  const ids = Array.from(
    overlay.querySelectorAll<HTMLElement>("[data-rite]"),
    (card) => card.dataset.rite!,
  );
  const cards = ids.map((id) => {
    const rite = RITE_BY_ID[id];
    const effect = riteEffect(rite);
    const change = riteChange(rite, (value) => number.format(value));
    const ability = riteAbility(rite)!;
    return {
      data: `data-rite="${id}"`,
      art: skillTile(ability.name, look === "a" ? "alone" : "scene")!,
      name: riteName(rite),
      of: `${skillName(ability)} · ${riteEffectLabel(effect)}`,
      badge: `<svg viewBox="0 0 16 16">${RITE_EFFECTS[effect].glyph}</svg>`,
      figure: change,
      text: change?.whole ? undefined : riteText(rite),
      ribbon: rite.tier === "major" ? "Phù chú lớn" : undefined,
    };
  });
  overlay.classList.remove("is-break");
  overlay.classList.add("is-rites");
  document.body.classList.add("raid-rites-open");
  overlay.innerHTML = screen(
    "Tester thắng hiệp 1",
    "Chọn 1 phù chú",
    12,
    choiceCards(cards, "row"),
    '<span class="sample-note">Giữ đến hết trận · hết giờ là chọn giùm bạn luôn</span>',
  );
}

function dressRaid(overlay: HTMLElement, look: Direction, picked: number) {
  const options = overlay.querySelector<HTMLElement>(
    ".raid-rite-options, .choice-cards",
  )!;
  const ids = Array.from(
    options.querySelectorAll<HTMLElement>("[data-raid-rite]"),
    (card) => card.dataset.raidRite as RaidRite,
  );
  options.outerHTML = choiceCards(
    ids.map((id, i) => ({
      data: `data-raid-rite="${id}"`,
      art: raidRiteTile(id, look === "a" ? "alone" : "scene")!,
      name: raidRiteName(id),
      text: RAID_WORDS[id],
      state:
        i < picked
          ? ("picked" as const)
          : picked === 2
            ? ("off" as const)
            : undefined,
    })),
    "grid",
  );
  overlay
    .querySelectorAll(".rites-pips > i")
    .forEach((pip, i) => pip.classList.toggle("on", i < picked));
}

function dressButtons(look: Direction) {
  document
    .querySelectorAll<SVGElement>(".touch-buttons svg[data-skill-art]")
    .forEach((icon) => {
      const tile = skillTile(
        icon.dataset.skillArt!,
        look === "a" ? "plain" : "scene",
      );
      if (!tile) throw new Error(`no tile for ${icon.dataset.skillArt}`);
      icon.outerHTML = tile;
    });
}

/** Dresses whichever of the three screens is open. */
export function dress(look: Direction, picked = 0) {
  document.documentElement.dataset.sample = look;
  const overlay = document.getElementById("arena-overlay")!;
  if (overlay.querySelector("[data-rite]")) dressPvp(overlay, look);
  else if (overlay.querySelector("[data-raid-rite]"))
    dressRaid(overlay, look, picked);
  else dressButtons(look);
}
