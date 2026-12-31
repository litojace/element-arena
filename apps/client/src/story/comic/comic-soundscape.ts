/**
 * What is heard behind the page being read (soundscapes/): its place's beds,
 * where no music plays (comic-music.ts). It follows the reader: pages in one
 * place share one sound that never starts again, another place fades in over
 * the last, and it gives way to what the page says (giving-way.ts).
 */
import type { BedLayer, BedPlayer } from "../../sounds/sound-beds";
import { BED_IDS } from "../../sounds/sound-files";
import type { ComicAudio } from "./comic-sounds";
import type { ComicPanel } from "./comic-types";
import { GivingWay, quietStretches } from "./giving-way";
import { placeOf } from "./soundscapes";
import { PLACES, type PlaceId } from "./soundscapes/places";

/** A place's level in a comic, of its beds' own: about the music's, so the
 *  tune is no step down from it (docs/story-audio/direction.md). */
const PLACE_LEVEL = 0.65;
/** The beds behind a page in this place, as a comic plays them. */
export const bedsOf = (place: PlaceId | undefined): readonly BedLayer[] =>
  place
    ? PLACES[place].beds.map((bed) => ({
        ...bed,
        volume: (bed.volume ?? 1) * PLACE_LEVEL,
      }))
    : [];

/** From one place to another, and into silence or out of it (s). */
export const CROSS_S = 1.2;

export class ComicSoundscape {
  private place?: PlaceId;
  private readonly giving: GivingWay;

  constructor(
    private readonly audio:
      (Pick<ComicAudio, "releaseSounds"> & { beds: BedPlayer }) | undefined,
  ) {
    this.giving = new GivingWay((level, s) => audio?.beds.level(level, s));
  }

  /** This panel just began to play; `music`: some is heard in it. */
  play(panel: ComicPanel, music: boolean) {
    if (!this.audio) return;
    this.goTo(music ? undefined : placeOf(panel));
    this.giving.play(quietStretches(panel), panel.sound?.soft);
  }

  /** A tap finished the panel. */
  hurry() {
    this.giving.hurry();
  }

  /** The comic closes: it fades with it, and its long recordings go. */
  close() {
    this.giving.stop();
    this.goTo(undefined);
    this.audio?.releaseSounds(BED_IDS);
  }

  private goTo(place: PlaceId | undefined) {
    if (place === this.place) return;
    this.place = place;
    this.audio?.beds.play(bedsOf(place), CROSS_S);
  }
}
