import { expect, it } from "vitest";
import { Arena } from "../../apps/server/src/simulation";
import {
  CHARACTERS,
  FIGHTER_IDS,
  packSnapshot,
  turretShot,
  unpackSnapshot,
  type Ability,
} from "@arena/shared";

/**
 * Projectiles and zones go over the wire as an ability id and are rebuilt
 * from the shared lookup. Every move of every champion (and anything derived
 * from one, like a lantern's shot) must come back identical, compact or full.
 */
it("rebuilds every champion's moves from their ids in a snapshot", () => {
  const a = new Arena("WIRE");
  const p = a.add("p", "P");
  a.start();
  const moves: Ability[] = FIGHTER_IDS.flatMap((id) => {
    const c = CHARACTERS[id];
    return [
      c.basic,
      ...c.skills,
      ...c.skills.filter((s) => s.turret).map(turretShot),
    ];
  });
  expect(moves.length).toBeGreaterThanOrEqual(FIGHTER_IDS.length * 5);
  const snap = a.snapshot();
  snap.projectiles = moves.map((ability, i) => ({
    id: i + 1,
    owner: p.id,
    x: 100,
    y: 100,
    vx: 1,
    vy: 0,
    remaining: 10,
    ability,
    color: 0,
  }));
  snap.zones = moves.map((ability, i) => ({
    id: i + 1000,
    owner: p.id,
    x: 100,
    y: 100,
    radius: ability.radius,
    until: 9,
    nextTick: 1,
    ability,
    color: 0,
  }));
  for (const wire of [
    packSnapshot(snap),
    packSnapshot(snap, { compact: true, metaRev: 1 }),
  ]) {
    expect(JSON.stringify(wire)).not.toContain('"ability"');
    const back = unpackSnapshot(JSON.parse(JSON.stringify(wire)));
    back.projectiles.forEach((pr, i) =>
      expect(pr.ability, moves[i].id).toEqual(moves[i]),
    );
    back.zones.forEach((z, i) =>
      expect(z.ability, moves[i].id).toEqual(moves[i]),
    );
  }
});

/**
 * The iPhone app carries its own copy of the client, built on the day it
 * was installed; the server moves on. A skill added after that build (30
 * Nov: Terradon's Bedrock Pillar) reached a 29 Nov app as an id it had
 * never heard of, came back as `ability: undefined`, and the battle scene
 * threw on it every frame: Phaser stops its loop at the first throw, so the
 * screen froze while the fighter kept moving for everyone else (1 Dec
 * 2026). An id this build doesn't know is now left out of the snapshot.
 */
it("leaves out projectiles and zones whose ability this build doesn't know", () => {
  const a = new Arena("WIRE");
  const p = a.add("p", "P", "terradon");
  a.start();
  const known = CHARACTERS.terradon.skills[0];
  const snap = a.snapshot();
  const shot = {
    owner: p.id,
    x: 100,
    y: 100,
    vx: 1,
    vy: 0,
    remaining: 10,
    color: 0,
  };
  const zone = {
    owner: p.id,
    x: 100,
    y: 100,
    radius: 50,
    until: 9,
    nextTick: 1,
    color: 0,
  };
  snap.projectiles = [
    { ...shot, id: 1, ability: known },
    { ...shot, id: 2, ability: { ...known, id: "a-skill-from-tomorrow" } },
  ];
  snap.zones = [
    { ...zone, id: 3, ability: known },
    { ...zone, id: 4, ability: { ...known, id: "a-skill-from-tomorrow" } },
  ];
  for (const wire of [
    packSnapshot(snap),
    packSnapshot(snap, { compact: true, metaRev: 1 }),
  ]) {
    const back = unpackSnapshot(JSON.parse(JSON.stringify(wire)));
    expect(back.projectiles.map((pr) => pr.id)).toEqual([1]);
    expect(back.zones.map((z) => z.id)).toEqual([3]);
    expect(back.zones[0].ability).toEqual(known);
  }
});
