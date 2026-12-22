/** In the page: a chapter 4 stage's own room, played through the client by a bot's hands, stepped a tick a frame. */
import { storyStage } from "../../packages/shared/src/story/catalog";
import { storyRoomPlan } from "../../packages/shared/src/story/room-plan";
import { packSnapshot, CHARACTERS } from "../../packages/shared/src/index";
import { ITS_DREAM } from "../../packages/shared/src/story/its-dream";
import { createStoryRoom, seatStory } from "../../apps/server/src/story/story-room";
import { padOf } from "../../apps/server/src/story/keepers/snoozaku-moves";
import { BotBrain } from "../../apps/server/src/bot";
import { audio } from "../../apps/client/src/battle/scene-deps";
const w = window as any;
/** Standing where a lane will strike. */
const inLane = (p: any, z: any) => { const dx = z.tx - z.x, dy = z.ty - z.y, l = Math.hypot(dx, dy) || 1, u = ((p.x - z.x) * dx + (p.y - z.y) * dy) / l; return u > 60 && u < l && Math.abs((p.x - z.x) * dy - (p.y - z.y) * dx) / l < z.radius * 0.7; };
export function open(o: any) {
  const { chapter, stage } = storyStage(o.stage)!;
  const plan = storyRoomPlan(stage, !!o.encore, o.seed, o.champion);
  const arena: any = createStoryRoom(w.__snap?.code ?? "STORY42", plan);
  arena.serial = o.serial ?? 1000;
  const me = arena.add("me", o.name ?? "Kiwi", o.champion);
  const run = seatStory(arena, { accountId: "demo", playerId: "me", chapter, stage, plan } as any, o.seed);
  const brain = new BotBrain("me", o.level ?? "human", o.seed * 7 + 3);
  arena.start(); arena.acknowledgeInstructions("me");
  let wrongs = o.wrongs ?? 0, lastDream: any, wrongPad: any;
  const hands = () => {
    if (arena.phase !== "playing") return {};
    let i: any = arena.botInput(me, brain.think(arena, me));
    const d = arena.raid?.dream;
    if (d && arena.storyDream && d.id === arena.storyDream.id && d !== lastDream) { lastDream = d; wrongPad = undefined;
      if (wrongs-- > 0) { const right = arena.storyDream.runes[0]; // the pad across the way, with nothing between
        const c = { x: 800, y: 560 }; wrongPad = (["circle", "star", "moon", "wave"] as any[]).filter((r) => r !== right).map(padOf).sort((a: any, b: any) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0]; } }
    if (d && wrongPad && arena.time - d.startedAt <= 2.6) i = { ...i, dx: 0, dy: 0, dash: false, jump: false };
    else if (d && wrongPad) { const dx = wrongPad.x - me.x, dy = wrongPad.y - me.y, l = Math.hypot(dx, dy); i = { ...i, dx: l > 20 ? dx / l : 0, dy: l > 20 ? dy / l : 0, basic: false, skill: -1, dash: false, jump: false }; }
    return i;
  };
  let live = false, seq = 0;
  w.__emit = (ev: string, data: any) => { if (ev !== "input" || !live) return; const h: any = hands(); for (const k of ["dx", "dy", "aimX", "aimY", "basic", "skill", "dash", "jump", "ex"]) if (h[k] !== undefined) data[k] = h[k]; arena.enqueue(me, { ...data }); };
  const emit = () => { w.__snap = packSnapshot({ ...arena.snapshot(), ...(arena.dreamFor ? { raidDream: arena.dreamFor("me") } : {}) }); w.__push?.(); };
  const own = () => { arena.submit(me, { dx: 0, dy: 0, aimX: 0, aimY: 0, basic: false, skill: -1, dash: false, jump: false, ...hands(), seq: ++seq }); arena.tick(); };
  w.__film = {
    arena, me, run, emit,
    skip(sec: number) { for (let t = 0; t < sec * 30; t++) own(); emit(); },
    skipTo(what: string, most: number) { for (let t = 0; t < most * 30; t++) { own(); const k = arena.raid?.attack?.kind ?? arena.raid?.attack; if (what === "playing" ? arena.phase === "playing" : (arena.raid?.warnings ?? []).some((z: any) => z.kind === what && me.hp > 45 && inLane(me, z))) { emit(); return t; } if (arena.phase === "finished") break; } return -1; },
    goLive() { live = true; me.ack = 0; },
    tick() { arena.drainInputs(); arena.tick(); emit(); (audio as any).sfxVoices = 0; },
    hold() { const b = arena.boss(); arena.raid.phase = 3; b.hp = arena.raid.maxHp * 0.06; arena.damage(b, 99999, "me"); },
    told() { const s = arena.raid; return { phase: arena.phase, t: +arena.time.toFixed(2), me: [Math.round(me.x), Math.round(me.y), Math.round(me.hp)], msg: s?.message, step: s?.dream?.step, runes: arena.storyDream?.runes, stood: s?.dream?.stood, attack: s?.attack?.kind ?? s?.attack, hits: arena.events.filter((e: any) => e.kind === "hit" && e.target === "me").map((e: any) => [e.id, e.value]), won: run.facts.won }; },
  };
}
const seen = new WeakMap<Animation, number>(); let clock = 0;
export function stepAnimations(ms: number) { clock += ms; for (const a of document.getAnimations()) { if (!seen.has(a)) { seen.set(a, clock - ms - (Number(a.currentTime) || 0)); a.pause(); } a.currentTime = clock - seen.get(a)!; } }
export async function sound({ from, seconds }: { from: number; seconds: number }) {
  const b: AudioBuffer = await w.__off.startRendering(); const a = Math.round(from * b.sampleRate), n = Math.round(seconds * b.sampleRate);
  const L = b.getChannelData(0), R = b.getChannelData(1), pcm = new Int16Array(n * 2); let peak = 0;
  for (let i = 0; i < n; i++) for (const [c, x] of [[0, L], [1, R]] as const) { const v = Math.max(-1, Math.min(1, x[a + i] ?? 0)); peak = Math.max(peak, Math.abs(v)); pcm[i * 2 + c] = Math.round(v * 32767); }
  const u = new Uint8Array(pcm.buffer); let t = ""; for (let i = 0; i < u.length; i += 0x8000) t += String.fromCharCode(...u.subarray(i, i + 0x8000)); return { pcm: btoa(t), peak };
}
