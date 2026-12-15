/**
 * The four PvP courts as they were before the courts' redesign (Dec 2026),
 * written out as data. A room holding a client that can't read a court from
 * the match state (an iPhone app built before) plays these, so what it draws
 * and predicts matches what the server plays.
 *
 * Never edit, and never build from ARENAS: these are what those builds
 * carry, whatever the courts become (tests/unit/court-layout.test.ts).
 */
import type { CourtLayout } from "./index.js";

export type LegacyCourtId =
  "classic" | "tide-pools" | "ember-forge" | "shifting-ruins";

const deepFreeze = <T>(v: T): T => {
  if (v && typeof v === "object") {
    for (const k of Object.keys(v))
      deepFreeze((v as Record<string, unknown>)[k]);
    Object.freeze(v);
  }
  return v;
};

export const LEGACY_ARENAS: Readonly<Record<LegacyCourtId, CourtLayout>> =
  deepFreeze<Record<LegacyCourtId, CourtLayout>>({
    classic: {
      obstacles: [
        {
          x: 490,
          y: 240,
          w: 90,
          h: 130,
        },
        {
          x: 1020,
          y: 530,
          w: 90,
          h: 130,
        },
        {
          x: 490,
          y: 530,
          w: 90,
          h: 130,
        },
        {
          x: 1020,
          y: 240,
          w: 90,
          h: 130,
        },
        {
          x: 750,
          y: 390,
          w: 100,
          h: 120,
        },
      ],
      hazards: [],
    },
    "tide-pools": {
      obstacles: [
        {
          x: 490,
          y: 240,
          w: 90,
          h: 130,
        },
        {
          x: 1020,
          y: 530,
          w: 90,
          h: 130,
        },
        {
          x: 490,
          y: 530,
          w: 90,
          h: 130,
        },
        {
          x: 1020,
          y: 240,
          w: 90,
          h: 130,
        },
      ],
      hazards: [
        {
          kind: "pool",
          x: 800,
          y: 450,
          radius: 120,
          period: 7,
          offset: 7,
          warn: 1.2,
          damage: 8,
          knockback: 170,
          ground: false,
          status: "slow",
          statusDuration: 0.3,
        },
      ],
    },
    "ember-forge": {
      obstacles: [
        {
          x: 490,
          y: 240,
          w: 90,
          h: 130,
        },
        {
          x: 1020,
          y: 530,
          w: 90,
          h: 130,
        },
        {
          x: 490,
          y: 530,
          w: 90,
          h: 130,
        },
        {
          x: 1020,
          y: 240,
          w: 90,
          h: 130,
        },
        {
          x: 750,
          y: 390,
          w: 100,
          h: 120,
        },
      ],
      hazards: [
        {
          kind: "vent",
          x: 650,
          y: 160,
          radius: 78,
          period: 8,
          offset: 4,
          warn: 1.1,
          damage: 14,
          knockback: 0,
          ground: true,
          status: "burn",
          statusDuration: 2,
        },
        {
          kind: "vent",
          x: 950,
          y: 740,
          radius: 78,
          period: 8,
          offset: 4,
          warn: 1.1,
          damage: 14,
          knockback: 0,
          ground: true,
          status: "burn",
          statusDuration: 2,
        },
        {
          kind: "vent",
          x: 950,
          y: 160,
          radius: 78,
          period: 8,
          offset: 8,
          warn: 1.1,
          damage: 14,
          knockback: 0,
          ground: true,
          status: "burn",
          statusDuration: 2,
        },
        {
          kind: "vent",
          x: 650,
          y: 740,
          radius: 78,
          period: 8,
          offset: 8,
          warn: 1.1,
          damage: 14,
          knockback: 0,
          ground: true,
          status: "burn",
          statusDuration: 2,
        },
      ],
    },
    "shifting-ruins": {
      obstacles: [
        {
          x: 490,
          y: 240,
          w: 90,
          h: 130,
        },
        {
          x: 1020,
          y: 530,
          w: 90,
          h: 130,
        },
        {
          x: 490,
          y: 530,
          w: 90,
          h: 130,
        },
        {
          x: 1020,
          y: 240,
          w: 90,
          h: 130,
        },
      ],
      shifting: {
        rect: {
          x: 750,
          y: 390,
          w: 100,
          h: 120,
        },
        up: 7,
        down: 5,
        warn: 1,
      },
      hazards: [],
    },
  });

export const isLegacyCourt = (id: string): id is LegacyCourtId =>
  Object.hasOwn(LEGACY_ARENAS, id);
