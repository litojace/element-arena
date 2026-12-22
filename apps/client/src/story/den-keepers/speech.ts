/**
 * What a Keeper says when tapped (docs/den-keepers.md): one bubble by its
 * head, measured and placed once a tap (bubble-spot.ts). It lies over the
 * party, so a fighter's ears never cut its words.
 */
import { bubbleSpot, type Box } from "./bubble-spot";

/** What a line never covers, and what it covers only for want of room. */
const CONTROLS =
    "#account-profile, #account-coins, #chat-button, #hub-scenes, #home-settings, .lobby-rail, #lobby-journey, #lobby-guide, .lobby-play-button, .lobby-play-status, .lobby-step, .lobby-party-bar, .lobby-invite button",
  FACES = ".lobby-fighter-art, .lobby-member-art, #lobby-keepers .dk";
/** From the stage's edges. */
const EDGE = 6;

const boxesOf = (selector: string, except?: Element): Box[] =>
  Array.from(document.querySelectorAll(selector))
    .filter((el) => el !== except)
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width > 0 && r.height > 0);

/** As wide as its words: two balanced lines leave a box's sides empty. */
function hugWords(line: HTMLElement) {
  line.style.width = "";
  const words = document.createRange();
  words.selectNodeContents(line);
  const own = getComputedStyle(line),
    sides = parseFloat(own.paddingLeft) + parseFloat(own.paddingRight);
  line.style.width = `${Math.ceil(words.getBoundingClientRect().width + sides) + 1}px`;
}

/** `line` is laid out in `stage`, both on the page for as long as the Lobby. */
export function speechBubble(stage: HTMLElement, line: HTMLElement) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const hush = () => {
    clearTimeout(timer);
    line.hidden = true;
  };
  const say = (keeper: HTMLElement, text: string, ms: number) => {
    line.textContent = text;
    // Measured at its full size: a pop still playing scales it down.
    line.classList.remove("is-popping");
    line.hidden = false;
    hugWords(line);
    const all = stage.getBoundingClientRect();
    const spot = bubbleSpot(
      keeper.getBoundingClientRect(),
      { w: Math.ceil(line.offsetWidth), h: line.offsetHeight },
      {
        left: all.left + EDGE,
        top: all.top + EDGE,
        right: all.right - EDGE,
        bottom: all.bottom - EDGE,
      },
      boxesOf(CONTROLS),
      boxesOf(FACES, keeper),
    );
    line.dataset.side = spot.side;
    line.style.left = `${Math.round(spot.left - all.left)}px`;
    line.style.top = `${Math.round(spot.top - all.top)}px`;
    line.style.setProperty("--tail", `${Math.round(spot.tail)}px`);
    line.classList.add("is-popping");
    clearTimeout(timer);
    timer = setTimeout(hush, ms);
  };
  return { say, hush };
}
