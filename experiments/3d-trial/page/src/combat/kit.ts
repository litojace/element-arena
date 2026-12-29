/** Voltkit's three attacks: the game's own damage; ranges in this court's metres. */
export const KIT = {
  dart: { name: "Spark Dart", damage: 6, cooldown: 0.4, range: 7.6, speed: 17, fires: 0.17 },
  // The game's waits are 8 s and 20 s; a trial shouldn't be spent waiting.
  lance: { name: "Static Lance", damage: 20, cooldown: 5, range: 10, speed: 27, fires: 0.41, stun: 0.9 },
  storm: { name: "Thunderstorm", damage: 14, cooldown: 11, range: 12, bolts: [0.6, 0.78, 0.96, 1.3], reach: 1.7, stun: 0.6 },
} as const;
export type Attack = keyof typeof KIT;
export const ATTACKS = Object.keys(KIT) as Attack[];
