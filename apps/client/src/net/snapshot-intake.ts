import type { Socket } from "socket.io-client";
import {
  RULES,
  unpackSnapshot,
  type Fighter,
  type Input,
  type MetaCache,
  type Snapshot,
  type WireSnapshot,
} from "../../../../packages/shared/src/index";
import {
  eventId,
  local,
  myId,
  nextLockAttempt,
  owedSteps,
  pending,
  replacedAccount,
  selected,
  seq,
  setEventId,
  setExArmedUntil,
  setLocal,
  setOwedSteps,
  setPending,
  setRaidCarryNow,
  setSavingRoomPick,
  setSelected,
  setSeq,
  setState,
  state,
  watching,
} from "../app/app-state";
import type { NetMeter } from "../battle-perf";
import { t } from "../i18n";
import { shownPick, type LobbySelection } from "../lobby-selection";
import { knockbackShove } from "../battle/knockback-shove";
import { correctionCause } from "../networking/correction-cause";
import {
  expectedPush,
  pushResidual,
  withoutPush,
} from "../networking/expected-push";
import type { InterpolationBuffer } from "../networking/interpolation";
import { measuredPushes } from "../networking/measured-push";
import { followSnapshots } from "../networking/snapshot-stream";
import type {
  ImpactPrediction,
  LocalTimeline,
  ShotTimeline,
} from "../networking/timeline-lead";
import { courtsAhead } from "../courts/court-ahead";
import { kit, phaser } from "../phaser-runtime";
import { localizeStoryNames } from "../story/story-names";
import {
  carryCurrent,
  carryTaunt,
  raidCarry,
  serverSteps,
} from "../predict-fighter";
import type { setupPWA } from "../pwa";

/*
 * A room's snapshots as they arrive (whole ones and deltas alike, as whole
 * snapshots): the room's state, your seat, your fighter replayed over the
 * inputs the server hasn't answered, and the room's events played once.
 * Moved out of main.ts as it was (docs/code-health-plan.md, step C2); what
 * it needs from main.ts comes in the context. The scene, which main.ts
 * still owns until step C3, is read through a getter, so each read sees
 * the scene of that moment, as before.
 */

/** What this needs of the battle scene (ArenaScene in main.ts). */
interface SceneHooks {
  clearActions(): void;
  stopInputClock(): void;
  syncInputClock(): void;
  observeSnapshot(next: Snapshot, previous?: Snapshot): void;
  effect(event: Snapshot["events"][number]): void;
  /** Where everyone is drawn (battle/drawn-places.ts). */
  places: {
    /** Your next step comes in pushed by a hit: draw the push as a shove. */
    self: { shove(dx: number, dy: number): void };
    endPushes(next: Snapshot, pushes?: ReadonlyMap<string, unknown>): void;
  };
}

export interface SnapshotIntakeContext {
  impacts: ImpactPrediction;
  lobbySelection: LobbySelection;
  measureHitGap: (
    event: { x: number; y: number; at?: number; miss?: boolean },
    snapshotTime: number,
  ) => void;
  netMeter: NetMeter;
  predict: (p: Fighter, input: Input, time: number) => void;
  prepareBattlePrediction: () => void;
  pwa: ReturnType<typeof setupPWA>;
  recoverSnapshotMeta: (code: string, rev: number) => void;
  remoteFrames: InterpolationBuffer;
  renderBattle: () => void;
  renderMenu: () => void;
  reportMatch: (matchId: string) => Promise<void>;
  shotTimeline: ShotTimeline;
  snapshotMeta: MetaCache;
  stopControls: () => void;
  syncFighterArt: () => void;
  syncFlair: (me: Fighter) => void;
  syncStreak: () => void;
  timeline: LocalTimeline;
  toast: (message: string) => void;
  scene: () => SceneHooks | undefined;
}

export function followRoomSnapshots(
  socket: Socket,
  {
    impacts,
    lobbySelection,
    measureHitGap,
    netMeter,
    predict,
    prepareBattlePrediction,
    pwa,
    recoverSnapshotMeta,
    remoteFrames,
    renderBattle,
    renderMenu,
    reportMatch,
    shotTimeline,
    snapshotMeta,
    stopControls,
    syncFighterArt,
    syncFlair,
    syncStreak,
    timeline,
    toast,
    scene,
  }: SnapshotIntakeContext,
) {
  followSnapshots(socket, (snapshot: WireSnapshot) => {
    if (replacedAccount) return;
    const spectator = !myId && !!watching;
    // A stale room (we left it) can still send a last snapshot: ignore it.
    if (spectator && snapshot.code !== watching) return;
    if (state?.phase !== snapshot.phase || state?.round !== snapshot.round) {
      scene()?.clearActions();
      scene()?.stopInputClock();
      remoteFrames.clear();
      timeline.clear();
      shotTimeline.clear();
      impacts.clear();
    }
    const previous = state;
    // No rite choice mid-fight: at each new chapter the rites grow a step.
    if (
      snapshot.raid &&
      previous?.raid &&
      previous.code === snapshot.code &&
      snapshot.raid.phase > previous.raid.phase &&
      (snapshot.raid.rites[myId ?? ""] ?? []).length
    )
      toast(t("match.raid.chapter", { n: snapshot.raid.phase }));
    if (
      snapshot.phase === "lobby" &&
      (previous?.phase !== "lobby" || previous.code !== snapshot.code)
    ) {
      setSavingRoomPick("");
      nextLockAttempt();
    }
    setState(unpackSnapshot(snapshot, snapshotMeta));
    // Never true (unpackSnapshot always gives one): it tells TypeScript the
    // shared state, now an import, is set from here on.
    if (!state) return;
    // A story room's Echoes and allies, named in the player's language.
    localizeStoryNames(state);
    if (
      snapshot.metaRev !== undefined &&
      !snapshotMeta.current(snapshot.code, snapshot.metaRev)
    )
      recoverSnapshotMeta(snapshot.code, snapshot.metaRev);
    scene()?.observeSnapshot(state, previous);
    pwa.snapshot();
    const receivedAt = performance.now();
    // How far this snapshot's hits pushed whom, to draw as a slide.
    const pushes =
      previous?.phase === "playing" && previous.code === state.code
        ? measuredPushes(
            previous,
            state,
            state.events.filter((e) => e.id > eventId),
          )
        : undefined;
    if (previous?.phase !== state.phase)
      scene()?.places.endPushes(state, pushes);
    // Your own is drawn from its prediction (the shove, below).
    pushes?.delete(myId);
    remoteFrames.add(state, receivedAt, pushes);
    netMeter.snapshot(
      receivedAt,
      state.phase === "playing" && !document.hidden,
    );
    // The match begins: the line is its own.
    if (previous?.phase === "lobby" && state.phase !== "lobby")
      void courtsAhead(state);
    const me = state.players.find((p) => p.id === myId);
    if (!me) {
      timeline.snapshot(0, receivedAt, state.time);
      if (!spectator) return;
      for (const event of state.events)
        if (event.id > eventId) {
          if (scene() && state.phase !== "lobby") scene()?.effect(event);
          setEventId(Math.max(eventId, event.id));
        }
      if (state.phase === "lobby") renderMenu();
      else renderBattle();
      return;
    }
    setSelected(
      lobbySelection.reconcile(
        shownPick(state, me, selected),
        state.phase === "lobby",
      ),
    );
    if (state.phase === "lobby") {
      syncFlair(me);
      syncStreak();
    }
    setSeq(Math.max(seq, me.ack));
    setPending(pending.filter((i) => i.seq > me.ack));
    // Outside play the server drops inputs without answering them (Arena.
    // submit): the ones sent as a round ended would be replayed on your
    // fighter at every snapshot, and it ran on the spot through the round's
    // end and the next countdown (owner, 20 Nov 2026).
    if (state.phase !== "playing") setPending([]);
    if (me.hp <= 0 || me.out) {
      setPending([]);
      setOwedSteps(0);
      if (previous?.players.some((p) => p.id === myId && p.hp > 0 && !p.out)) {
        stopControls();
        setExArmedUntil(0);
      }
    }
    // Where your fighter was predicted to be, to measure how far this
    // snapshot moves it (a correction you see as a jerk).
    const predicted =
      local &&
      previous?.code === state.code &&
      previous.round === state.round &&
      state.phase === "playing" &&
      me.hp > 0
        ? { x: local.x, y: local.y }
        : undefined;
    // Every unanswered input is a step; late ones for ticks the server held
    // step at those ticks' times (serverSteps, Fighter.held).
    setOwedSteps(me.held ?? 0);
    if (state.phase === "playing" && !document.hidden) netMeter.held(owedSteps);
    const steps = serverSteps(pending, owedSteps);
    timeline.snapshot(
      Math.max(0, pending.length - owedSteps),
      receivedAt,
      state.time,
    );
    setLocal(structuredClone(me));
    if (!local) return; // never: a copy of your seat (narrows the import)
    prepareBattlePrediction();
    carryCurrent(local, state.time);
    carryTaunt(local, state.players, state.time);
    // Tidelotl's Undertow, Bubble Prison and roots move you before your input
    // does: predicted from this snapshot on (stepRaidCarry in predict()).
    setRaidCarryNow(
      raidCarry(
        me,
        state.raid,
        state.players.find((p) => p.raidBoss),
        state.time,
      ),
    );
    for (const { input, tick } of steps)
      predict(local, input, state.time + tick / RULES.tick);
    if (predicted) {
      const was = previous?.players.find((p) => p.id === myId);
      const fresh = state.events.filter((e) => e.id > eventId);
      const at = state.time,
        players = state.players;
      const cause = correctionCause(me, was, fresh, at).cause;
      // Raids carry you (raidCarry) in ways a replay of a copy would miss.
      const push = state.raid
        ? undefined
        : expectedPush(me, was, fresh, state.players);
      const unpushed = withoutPush(me, push, (ghost) => {
        carryCurrent(ghost, at);
        carryTaunt(ghost, players, at);
        for (const { input, tick } of steps)
          predict(ghost, input, at + tick / RULES.tick);
      });
      netMeter.correction(
        Math.hypot(local.x - predicted.x, local.y - predicted.y),
        cause,
        pushResidual(unpushed, predicted),
      );
      // A hit's knockback is drawn as a shove, not a jump (predicted-draw.ts).
      const shove =
        cause === "hit" ? knockbackShove(local, unpushed, push) : undefined;
      if (shove) scene()?.places.self.shove(shove.x, shove.y);
    }
    for (const event of state.events)
      if (event.id > eventId) {
        if (scene() && state.phase !== "lobby") scene()?.effect(event);
        if (
          event.kind === "hit" &&
          event.target === myId &&
          state.phase === "playing"
        )
          measureHitGap(event, state.time);
        setEventId(Math.max(eventId, event.id));
      }
    if (
      state.phase === "finished" &&
      state.matchId &&
      !state.practice &&
      !state.training &&
      !state.arcade
    )
      void reportMatch(state.matchId);
    scene()?.syncInputClock();
    if (phaser()) kit.syncBossPrepaint(state);
    syncFighterArt();
    if (state.phase === "lobby") renderMenu();
    else renderBattle();
  });
}
