/**
 * The Keepers' notes at the Plaza's fountain (docs/keeper-notes.md): the
 * keys you play yours on, every note heard here, and the fountain's answer.
 * plaza-scene.ts owns the loop and the canvas; it calls `step` and the two
 * draws each frame. The server says what was sounded, for you to hear
 * (`plaza-note`) or only to see (`plaza-note-seen`).
 */
import type { Socket } from "socket.io-client";
import { PLAZA_FOUNTAIN } from "../../../../../packages/shared/src/plaza";
import type { Reply } from "../../../../../packages/shared/src/index";
import {
  fountainScore,
  isNoteId,
  NOTE_IDS,
  NOTE_PACE,
  NOTE_RULES,
  type KeeperNote,
  type KeeperNoteId,
  type NoteAudience,
  type PlazaNoteHeard,
  type ScoreNote,
} from "../../../../../packages/shared/src/keeper-notes";
import { t } from "../../i18n";
import type { FlyingBird } from "../plaza-birds";
import type { Drawable } from "../plaza-depth";
import type { CoverRect } from "../plaza-hud-cover";
import type { Spot } from "../plaza-scene-types";
import { FOUNT } from "../plaza-scene-layout";
import {
  drawNoteOver,
  drawNoteRing,
  LASTS,
  ringAgain,
  type NoteMark,
  type Ringing,
} from "./notes-art";
import { drawFlyingBird, notStoodBefore } from "./birds-behind";
import { drawFountainNotes } from "./fountain-picture";
import { JET_S, SPLASH_S } from "./note-jets";
import { jetsTop } from "./note-riders";
import {
  notesLift,
  notesZoom,
  rimFront,
  type NotesView,
  type OpenAir,
} from "./note-places";
import {
  heardAt,
  playNote,
  prepareNotes,
  type NotesAudio,
} from "./note-sounds";
import { noteWonBy } from "./note-names";
import { hearers } from "./hearers";
import { notesBar } from "./notes-bar";
import { othersHeard } from "./others-heard";
import { rimNames } from "./rim-names";
import { restLeft, stillCounted } from "./press-pace";
import { drawNightShine, nightLights } from "./night-shine";
import { songRest } from "./song-rest";

type At = { x: number; y: number };

export interface FountainNotesOptions {
  socket: Socket;
  /** Where the keys go: the Plaza's HUD. */
  hud: Element;
  audio: NotesAudio;
  /** Whether to ask for this player's own notes, and the recordings (story
   * screens shown). */
  playable: boolean;
  /** Whether you have a party to play for. */
  inParty: () => boolean;
  me: () => At & { id: number | null };
  /** A walker here now, and their name; undefined: gone, or not here yet. */
  walker: (id: number) => (At & { name: string }) | undefined;
  /** Blocked by this player: neither heard, seen nor named. */
  blocked: (id: number) => boolean;
  /** Every walker's name plate, now. */
  plates: () => readonly CoverRect[];
  onScreen: () => boolean;
  low: () => boolean;
  /** How dark it is (0..1). */
  night: () => number;
  reduced: boolean;
  toast: (message: string) => void;
}

/** A note just sounded: where, by whom, and when their next one took its
 * place over their head. */
interface Sounded extends At {
  note: KeeperNoteId;
  by: number | null;
  at: number;
  over?: number;
}

/** The answer being given: its notes and its end. */
interface Show {
  score: ScoreNote[];
  whole: boolean;
  /** For you to hear, not only to see. */
  aloud: boolean;
  startedAt: number;
  /** How many of its notes have sounded. */
  played: number;
  endsAt: number;
  /** What to say when it ends, to those who were near. */
  bravo?: string;
}

/** An answer a party woke: it waits for the end of their tune. */
interface Waiting {
  answer: NonNullable<PlazaNoteHeard["answer"]>;
  aloud: boolean;
  from: number;
}

/** How high its jets leap (px): the whole scale's, and a part's. */
const JET_TALL = 94,
  JET_SHORT = 72;
/** How long a party's tune has been over when the fountain answers it (s). */
const TUNE_ENDS = NOTE_RULES.tuneEndsMs / 1000;
/** How much of the way to the fountain the camera leans while notes ring. */
const LEAN = 0.6;
/** Your fighter, from the ground they stand on to their name (px). */
const YOU = { head: 78, feet: 12 };
/** The LOBBY and PLAZA tabs along a phone's top, and a little air. */
const TABS_PX = 54;

/** Seconds, on the page's clock: a slow frame never slows the music. */
const clock = () => performance.now() / 1000;

export type FountainNotesView = ReturnType<typeof createFountainNotes>;

export function createFountainNotes(o: FountainNotesOptions) {
  const mine = new Set<KeeperNoteId>();
  let sounded: Sounded[] = [];
  const ringing = new Map<KeeperNoteId, Ringing>();
  let show: Show | null = null;
  let waiting: Waiting | null = null;
  const song = songRest(o.audio);
  /** The water thrown up for an answer's notes, on the page's clock. Each
   * falls back in its own time, even once a bigger answer has begun. */
  let jets: { note: KeeperNoteId; at: number; height: number }[] = [];
  let lastPress = -1;
  /** When your latest notes sounded, oldest first (press-pace.ts). */
  let presses: number[] = [];
  /** The notes somebody else played last: the keys show whose they are. */
  const others = new Set<KeeperNoteId>();
  let airClear = false;
  /** Where the open keys start, down the screen (px; read as they open). */
  let keysTop: number | undefined;
  /** The empty marks' strength: they fade in and out with the first note. */
  let marks = 0;
  const names = rimNames(FOUNT);
  /** The fountain's ringing notes in the frame being drawn, once they are:
   * those in plain sight. */
  let inSight: readonly NoteMark[] = [];
  /** All of them, whoever stands before them. */
  let drawn: readonly NoteMark[] = [];
  let steppedAt = clock();
  const look = () => ({
    low: o.low(),
    reduced: o.reduced,
    night: o.night(),
  });
  const loudness = () => {
    const me = o.me();
    return heardAt(
      Math.hypot(me.x - PLAZA_FOUNTAIN.x, me.y - PLAZA_FOUNTAIN.y),
    );
  };

  const spot: Spot = {
    id: "notes",
    x: PLAZA_FOUNTAIN.x,
    y: PLAZA_FOUNTAIN.y,
    r: NOTE_RULES.reach,
    label: t("storynotes.button"),
    icon: "note",
    act: () => (bar.open ? closeBar() : openBar()),
  };
  const bar = notesBar(o.hud, {
    press,
    close: closeBar,
    picked: sayAlone,
  });
  /** With no party, "Party" is you alone: said, or they'd wait for an
   * audience. */
  function sayAlone(who: NoteAudience) {
    if (who === "party" && !o.inParty()) o.toast(t("storynotes.hearers.solo"));
  }
  let saidAlone = false;
  const lightKeys = () => bar.ringing(new Set(ringing.keys()), others);
  /** Marks the page while the keys are up: what stands there makes room
   * (themes/poster/keeper-notes.css; the toast, plaza.css). */
  function playing(on: boolean) {
    o.hud.classList.toggle("is-playing-notes", on);
    document.body.classList.toggle("plaza-notes-open", on);
  }
  function openBar() {
    // Asked again: a note won since the Plaza opened is there.
    askMine();
    bar.show(mine);
    lightKeys();
    playing(true);
    keysTop = bar.top();
    if (!saidAlone) sayAlone(hearers());
    saidAlone = true;
  }
  function closeBar() {
    bar.hide();
    playing(false);
    keysTop = undefined;
  }

  /** (A server from before the notes never answers: none, then.) */
  function askMine() {
    o.socket
      .timeout(8000)
      .emit(
        "plaza-notes",
        {},
        (failed: unknown, r?: Reply & { notes?: unknown }) => {
          if (failed || !r?.ok || !Array.isArray(r.notes)) return;
          const had = mine.size;
          for (const id of r.notes) if (isNoteId(id)) mine.add(id);
          if (bar.open && mine.size > had) bar.show(mine);
        },
      );
  }

  /** Shows a note over whoever played it. Of a party's quick tune a few a
   * second: all of them would flicker. */
  function sound(note: Sounded, quick: boolean) {
    const last = sounded.filter((s) => s.by === note.by).at(-1);
    if (quick && last && note.at - last.at < NOTE_RULES.seenEveryMs / 1000)
      return;
    for (const s of sounded) if (s.by === note.by) s.over ??= note.at;
    sounded.push(note);
  }
  function press(note: KeeperNote) {
    const { id } = note;
    if (!mine.has(id)) return o.toast(noteWonBy(note));
    const now = clock(),
      who = hearers();
    if (now - lastPress < NOTE_PACE[who].gapMs / 1000) return;
    lastPress = now;
    presses = [...stillCounted(presses, now), now];
    // Yours sounds as you press it; the server's word lights the fountain.
    playNote(o.audio, id, 1);
    bar.strike(id);
    const { id: by, x, y } = o.me();
    sound({ note: id, by, x, y, at: now }, who === "party");
    o.socket
      .timeout(8000)
      .emit("plaza-note", { note: id, who }, (failed: unknown, r?: Reply) => {
        if (!failed && r && !r.ok && r.error) o.toast(r.error);
      });
  }

  /** `aloud`: the server sent it for you to hear. */
  const onNote = (heard: PlazaNoteHeard, aloud: boolean) => {
    if (!isNoteId(heard?.note) || !o.onScreen()) return;
    const now = clock(),
      yours = heard.by === o.me().id;
    if (!yours && !o.blocked(heard.by)) {
      if (aloud && othersHeard()) {
        playNote(o.audio, heard.note, 0.8 * loudness());
        if (heard.party && loudness() > 0) song.heard(now);
      }
      const who = o.walker(heard.by);
      if (who)
        sound(
          { note: heard.note, by: heard.by, x: who.x, y: who.y, at: now },
          !!heard.party,
        );
    }
    if (yours || o.blocked(heard.by)) others.delete(heard.note);
    else others.add(heard.note);
    if (heard.party && waiting) waiting.from = now + TUNE_ENDS;
    // The scale's marks stay lit for the show; nothing new rings till then.
    if (waiting || show?.whole) return;
    const rings = new Map(heard.ringing.filter(([id]) => isNoteId(id)));
    for (const id of ringing.keys()) if (!rings.has(id)) ringing.delete(id);
    for (const [id, ms] of rings) {
      const was = ringing.get(id),
        until = now + ms / 1000;
      ringing.set(
        id,
        was && id !== heard.note
          ? { ...was, until }
          : ringAgain(was, now, until),
      );
    }
    lightKeys();
    if (!heard.answer) return;
    // Your own notes, and your part in a tune, you always hear.
    aloud &&= othersHeard() || heard.answer.crew.includes(o.me().id ?? -1);
    if (!heard.party) return answer(heard.answer, aloud, now);
    waiting = { answer: heard.answer, aloud, from: now + TUNE_ENDS };
    for (const [id, n] of ringing) ringing.set(id, { ...n, until: Infinity });
  };
  const onHeard = (note: PlazaNoteHeard) => onNote(note, true),
    onSeen = (note: PlazaNoteHeard) => onNote(note, false);
  o.socket.on("plaza-note", onHeard);
  o.socket.on("plaza-note-seen", onSeen);

  function answer(
    { notes, crew }: NonNullable<PlazaNoteHeard["answer"]>,
    aloud: boolean,
    now: number,
  ) {
    const score = fountainScore(notes, [...ringing.keys()], crew.length > 1),
      whole = notes === NOTE_IDS.length;
    show = {
      score,
      whole,
      aloud,
      startedAt: now,
      played: 0,
      endsAt: now + score.at(-1)!.at + SPLASH_S,
    };
    jets = jets
      .filter((j) => j.at <= now)
      .concat(
        score.map((n) => ({
          note: n.note,
          at: now + n.at,
          height: jetHeight(),
        })),
      );
    if (!whole) return;
    // Its notes ring on to the end of the show, then rest.
    for (const [id, n] of ringing)
      ringing.set(id, { ...n, until: show.endsAt + 1 });
    if (loudness() < 0.3) return;
    show.bravo = bravo(crew);
  }
  /** Said once the show is over: who played it, or that you did alone. */
  function bravo(crew: number[]) {
    if (crew.length === 1 && crew[0] === o.me().id)
      return t("storynotes.whole.solo");
    const names = crew
      .filter((id) => !o.blocked(id))
      .flatMap((id) => o.walker(id)?.name ?? []);
    return names.length
      ? t("storynotes.whole", { names: names.join(", ") })
      : undefined;
  }
  /** The status line over the fountain steps aside for its jets. */
  function clearTheAir(clear: boolean) {
    if (clear === airClear) return;
    airClear = clear;
    o.hud.classList.toggle("is-fountain-playing", clear);
  }
  const jetHeight = () => (show?.whole ? JET_TALL : JET_SHORT);
  /** What the camera keeps in view now; none: it follows you as ever. */
  function inView(): NotesView | undefined {
    const answers = !!show && !o.reduced && loudness() >= 0.95;
    if (!bar.open && !answers) return;
    const { y } = o.me();
    return {
      you: { head: y - YOU.head, feet: y + YOU.feet },
      rim: bar.open ? rimFront(FOUNT) : undefined,
      jets: answers ? jetsTop(FOUNT, jetHeight()) : undefined,
    };
  }
  /** The screen between a phone's tabs and the keys. */
  const openAir = (height: number, zoom: number): OpenAir => ({
    height: height / zoom,
    from: TABS_PX / zoom,
    to: (keysTop ?? height) / zoom,
  });
  function endShow() {
    if (show?.bravo && o.onScreen()) o.toast(show.bravo);
    show = null;
  }

  if (o.playable) {
    askMine();
    void prepareNotes(o.audio);
  }

  return {
    spot,
    /** Whether this player has a note to play (the spot shows). */
    get playable() {
      return mine.size > 0;
    },
    /** A key pressed (lowercase): whether it was the notes'. */
    key(k: string) {
      if (!bar.open) return false;
      if (k === "escape") closeBar();
      else if (k.length === 1 && "12345678".includes(k))
        o.hud
          .querySelector<HTMLElement>(`[data-note="${NOTE_IDS[+k - 1]}"]`)
          ?.click();
      else return false;
      return true;
    },
    /** Each frame, `near`: at the fountain, free to play. */
    step(near: boolean) {
      const now = clock(),
        dt = Math.min(0.25, now - steppedAt);
      steppedAt = now;
      clearTheAir(!!show && loudness() > 0);
      if (!near && bar.open) closeBar();
      sounded = sounded.filter((s) => now - s.at < LASTS.sounded);
      jets = jets.filter((j) => now - j.at < JET_S);
      if (waiting && now >= waiting.from) {
        const { answer: woken, aloud } = waiting;
        waiting = null;
        answer(woken, aloud, now);
      }
      song.step(
        now,
        bar.open || (!!show?.whole && show.aloud && loudness() >= 0.3),
      );
      if (bar.open) bar.resting(restLeft(presses, now, hearers()) > 0);
      for (const [id, n] of ringing)
        if (n.until <= now) {
          ringing.delete(id);
          lightKeys();
        }
      // They go with the last note, over its own fade: no empty marks left
      // standing for a moment after a show.
      const last = Math.max(0, ...[...ringing.values()].map((n) => n.until));
      const want = Math.min(1, Math.max(0, last - now) / LASTS.fading);
      marks +=
        Math.sign(want - marks) * Math.min(Math.abs(want - marks), dt * 2);
      if (marks > 0) names.step(o.plates(), dt);
      else names.rest();
      if (!show) return;
      const age = now - show.startedAt;
      while (show.played < show.score.length) {
        const next = show.score[show.played]!;
        if (next.at > age) break;
        show.played++;
        // (Not a heap of late notes at once, back from another screen.)
        if (show.aloud && age - next.at < 0.25)
          playNote(o.audio, next.note, 0.9 * loudness());
      }
      if (now >= show.endsAt) endShow();
    },
    /**
     * How far the camera leans from you toward the fountain while notes ring,
     * so a phone's buttons on the right don't cover the missing marks. It
     * comes and goes as the marks do, and as you walk up or away.
     */
    lean: (camera: number) =>
      o.reduced ? 0 : (FOUNT.x - camera) * LEAN * marks * loudness(),
    /**
     * How far back the camera steps (1: not at all) and how far it looks up
     * from you (below 0: down), so the open keys cover neither you nor the
     * notes on the rim, and the fountain's jets clear a phone's tabs.
     * `height` and `zoom`: the screen's, in its own pixels; `camera`: where
     * it would look. The camera eases to both.
     */
    zoom(height: number, zoom: number) {
      const view = inView();
      return view ? notesZoom(view, openAir(height, 1), zoom) : 1;
    },
    lift(camera: number, height: number, zoom: number) {
      const view = inView();
      return view ? notesLift(view, openAir(height, zoom), camera) : 0;
    },
    /** How far (0..1) ringing notes lift the night round the fountain, so
     * their colours read after dark; it comes and goes as the marks do. */
    light: () => 0.85 * marks,
    /** The ringing notes' own lights in the night's map (night-shine.ts). */
    nightLights: () => nightLights(drawn),
    /** …and on the stone, over the night. */
    drawNight: (g: CanvasRenderingContext2D, night: number) =>
      drawNightShine(g, drawn, night),
    /** On the ground, under everyone. */
    drawGround(g: CanvasRenderingContext2D) {
      const now = clock();
      inSight = drawn = [];
      for (const s of sounded)
        drawNoteRing(g, s.note, s.x, s.y, now - s.at, look());
    },
    /** With the fountain, in its place among the bodies. */
    drawFountain(g: CanvasRenderingContext2D) {
      const now = clock();
      inSight = drawn = drawFountainNotes(
        g,
        FOUNT,
        {
          ringing,
          marks,
          names,
          jets: jets.map(({ note, at, height }) => ({
            note,
            age: now - at,
            height,
          })),
          splash: show?.whole
            ? now - show.startedAt - show.score.at(-1)!.at
            : undefined,
        },
        now,
        look(),
      );
    },
    /** Before each standing thing is drawn, in the Plaza's order: someone in
     * front of the fountain may hide a note. */
    before(thing: Drawable) {
      if (inSight.length) inSight = notStoodBefore(inSight, thing);
    },
    /** Every bird on the wing: behind the ringing notes. */
    drawBird(g: CanvasRenderingContext2D, bird: FlyingBird) {
      drawFlyingBird(g, inSight, bird);
    },
    /** Over everyone. */
    drawOver(g: CanvasRenderingContext2D) {
      const now = clock();
      for (const s of sounded)
        drawNoteOver(
          g,
          s.note,
          s.x,
          s.y,
          now - s.at,
          look(),
          s.over && now - s.over,
        );
    },
    /** The Lobby is in front: your keys put away, the song its own. */
    rest() {
      closeBar();
      song.end();
      // A tune's answer is a moment: not played late, on your way back.
      if (waiting) ringing.clear();
      waiting = null;
    },
    close() {
      o.socket.off("plaza-note", onHeard);
      o.socket.off("plaza-note-seen", onSeen);
      song.end();
      show = waiting = null;
      jets = [];
      clearTheAir(false);
      closeBar();
    },
    /** For the tests: what rings now, and whether the fountain answers. */
    state: () => ({
      mine: [...mine],
      ringing: [...ringing.keys()],
      /** The notes whose names on the rim show whole. */
      named: NOTE_IDS.filter((id) => names.of(id) === 1),
      show: show && { whole: show.whole, played: show.played },
      /** The notes whose water is up. */
      jets: jets.filter((j) => j.at <= clock()).map((j) => j.note),
    }),
  };
}
