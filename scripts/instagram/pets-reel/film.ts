/**
 * The pets Reel (README in docs/instagram.md, "Reels first"): tiny stories
 * of what the game's pets really do (docs/pets.md), each a gag read without
 * sound. Gag 1, the fountain: Coilemur trots past the fountain with its
 * Quillpup scurrying behind; it stops short, the Quillpup nearly runs into
 * its heels and curls into a spiky ball (its curl), rocks, then shakes it
 * off (its shake), while Coilemur turns round to look.
 */
import { gaitPose } from "../../../apps/client/src/plaza/plaza-gait";
import { canvas, ease, H, W, type G } from "../christmas-reel/kit";
import {
  drawFilmRig,
  filmPose,
  filmRig,
  type FilmPose,
} from "../christmas-reel/rig";
import { friendShadow, roundShadow } from "../christmas-reel/shadows";
import { makePet, type PetCue } from "./pet";
import { makePlaza, type View } from "./plaza";
import { G1 } from "./story";

const VIEW: View = { x: 1350, y: 1000, scale: 4.4 };
/** Where they walk: the paving in front of the fountain (film px). */
const FLOOR = 1500;
const CHAMP = 640;
const PET = 360;

export async function makeFilm() {
  const [plaza, side, front, pup] = await Promise.all([
    makePlaza(),
    filmRig("coilemur", "left", ["normal", "happy", "focus", "hurt"]),
    filmRig("coilemur", "down", ["normal", "happy", "focus", "hurt"]),
    makePet("pet-quillpup-cocoa", 7),
  ]);
  const out = canvas(W, H);

  /** Coilemur: trots in from the right, stops short, turns round to look. */
  const coilemur = (t: number) => {
    const k = ease(t, 0, G1.stop);
    const x = 1180 - 640 * (1 - (1 - Math.min(1, t / G1.stop)) ** 1.6);
    const walk = 1 - ease(t, G1.stop - 0.12, G1.stop + 0.08);
    const turned = t > G1.curl + 0.25;
    const p: FilmPose = filmPose();
    gaitPose(
      {
        time: t,
        phase: 0.3,
        walk,
        ground: 1,
        view: turned ? "down" : "left",
        id: "coilemur",
      },
      p,
    );
    p.mood = t > G1.shake + 0.1 ? "happy" : "normal";
    void k;
    return {
      rig: turned ? front : side,
      pose: p,
      at: { x, y: FLOOR, size: CHAMP },
    };
  };
  /** The Quillpup: scurries after, nearly bumps into the heels, curls, shakes. */
  const pupX = (t: number) => {
    const lead = coilemur(Math.min(t, G1.stop)).at.x;
    const gap = 300 - 90 * ease(t, G1.stop - 0.1, G1.curl);
    return lead + gap + 60;
  };
  const pupCue = (t: number): PetCue => {
    const moving = t < G1.curl;
    const curlP = (t - G1.curl) / (G1.shake - G1.curl);
    const shakeP = (t - G1.shake) / 0.9;
    return {
      speed: moving ? 2.4 : 0,
      flip: false,
      view: moving ? "side" : "front",
      trick:
        t >= G1.curl && t < G1.shake
          ? "curl"
          : t >= G1.shake && shakeP < 1
            ? "shake"
            : null,
      trickP: t < G1.shake ? curlP : shakeP,
    };
  };

  function frame(t: number) {
    const g = out.g;
    g.setTransform(1, 0, 0, 1, 0, 0);
    plaza.ground(g, VIEW);
    plaza.fountain(g, VIEW, t);
    const c = coilemur(t);
    const px = pupX(t);
    // One soft shadow each.
    roundShadow(g, px, FLOOR + 2, PET * 0.34);
    friendShadow(g, { at: c.at, pose: c.pose } as never);
    drawFilmRig(g, c.rig, c.pose, c.at);
    pup.draw(g, t, pupCue, px, FLOOR, PET);
    return out.c;
  }
  return { frame };
}
