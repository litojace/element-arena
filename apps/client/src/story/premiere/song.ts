/**
 * The premiere's song, cut to its pictures and its title (timing.ts): soft
 * under every voice, silent from the wrong note till somebody has been looked
 * at for it, and home on its last chord with the title's DO. How it was cut:
 * docs/music.md, "The premiere's"; scripts/music/cut-premiere.py prints the
 * gain.
 */
import type { FilmTrack } from "../../music/film-song";
import url from "../../music/premiere.m4a";

export const PREMIERE_SONG: FilmTrack = { url, gain: 0.0486 };
