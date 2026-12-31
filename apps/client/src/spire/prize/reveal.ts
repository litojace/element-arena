/**
 * What a climb won, handed over once the results have landed: each prize on
 * the "It's yours!" popup, drawn as the game draws it, with the button that
 * puts it on right there.
 */
import { PET_SKIN_BY_ID } from "../../../../../packages/shared/src/pets";
import type { RaidSlot } from "../../../../../packages/shared/src/raid";
import type { SpireState } from "../../../../../packages/shared/src/spire";
import type { SpireItem } from "../../../../../packages/shared/src/spire-items";
import { toast } from "../../app/toast";
import { cosmeticName } from "../../cosmetic-names";
import { t } from "../../i18n";
import { queueReveal } from "../../reward-reveal";
import { petFollowsLine } from "../../screens/pets-view";
import { openBought } from "../../screens/bought/bought-popup";
import { playFighter, playPet } from "../../screens/bought/bought-stages";
import type { ShopPreviewHandle } from "../../shop-preview";
import { prizeMoment, type PrizeOwner } from "./moment";
import { wonOn, wonPrizes } from "./won";

/** The results come first, as after a raid clear's own rewards. */
const AFTER_RESULTS_MS = 1800;

/** Who won it, and how a piece is put on. */
export interface PrizeWearer extends PrizeOwner {
  wearLook(slot: RaidSlot, id: string): Promise<void>;
  wearPetLook(id: string): Promise<void>;
}

/**
 * The live fighter over its still one. Loaded here, never with the page: it
 * brings Phaser (scripts/verify-pwa.mjs), which a fight has loaded already.
 */
function playLive(modal: HTMLElement) {
  let fighter: ShopPreviewHandle | undefined,
    stop = playFighter(modal, undefined),
    closed = false;
  void import("../../shop-preview")
    .then(({ mountShopPreview }) => {
      if (closed) return;
      fighter = mountShopPreview(modal);
      stop();
      stop = playFighter(modal, fighter);
    })
    .catch(() => {
      // The still fighter stays: the prize can be worn without the live one.
    });
  return () => {
    closed = true;
    stop();
    fighter?.();
  };
}

/** Its drawing comes alive; Low graphics keeps the still one it opens with. */
function play(modal: HTMLElement, item: SpireItem, low?: boolean) {
  if (item.slot === "pet-look") return playPet(modal);
  if (low || item.slot === "frame") return playFighter(modal, undefined);
  return playLive(modal);
}

/** Puts it on; what to say once it is. */
async function putOn(item: SpireItem, who: PrizeWearer) {
  if (item.slot === "pet-look") {
    await who.wearPetLook(item.id);
    return petFollowsLine(PET_SKIN_BY_ID[item.id]);
  }
  await who.wearLook(item.slot, item.id);
  return t("fighters.toast.equippedAll", {
    name: cosmeticName(item.id) ?? item.name,
  });
}

/** Shows one prize; done once it is closed, worn or not. */
const handOver = (item: SpireItem, who: PrizeWearer) =>
  new Promise<void>((done) => {
    openBought(prizeMoment(item, who), {
      wear: async () => toast(await putOn(item, who), "ok"),
      missed: (message) => toast(message, "error"),
      play(modal) {
        const stop = play(modal, item, who.worn.low);
        return () => {
          stop();
          done();
        };
      },
    });
  });

const shown = new Set<string>();
/** Called at every drawing of the results: each prize is handed over once. */
export function showSpirePrizes(
  s: Pick<SpireState, "saves">,
  myId: string,
  who: PrizeWearer,
) {
  const fresh = wonPrizes(wonOn(s, myId), who.pets).filter(
    (i) => !shown.has(`${myId}:${i.id}`),
  );
  if (!fresh.length) return;
  for (const i of fresh) shown.add(`${myId}:${i.id}`);
  setTimeout(() => {
    for (const i of fresh) void queueReveal(() => handOver(i, who));
  }, AFTER_RESULTS_MS);
}
