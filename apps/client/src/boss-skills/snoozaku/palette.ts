// The clouds, the night and the lamplight of Snoozaku's dreams: its body's
// own colors (Bosses 2.0's palette for it), for the sculptures and for what
// is drawn in the fight alike.
export const DREAM = {
  /** A cloud from its underside to where the sun is on it. */
  cloud: [0x8573cf, 0xb3a2ee, 0xe0d6ff, 0xffffff],
  sun: 0xffe3cc,
  /** The same cloud, once it is a storm (a tint). */
  storm: 0x9d8ae0,
  /** Night, from its depth to its edge. */
  night: [0x170b3a, 0x2a1d63, 0x4a37a0],
  line: 0x2c1c5e,
  cream: 0xfff3dd,
  /** A lamp's glass, lit. */
  gold: [0xb8691b, 0xf3b93e, 0xffe08a, 0xfff8d6],
  /** And gone out. */
  ash: [0x4a3f7c, 0x7568ab],
  /** The Quiet Zone's own teal, two steps deeper: its water, and its rim. */
  quiet: [0x0c5f66, 0x2aa79b],
  rose: 0xf7b0cb,
  /** Its own fur: the side away from the sun, the fur, and the sun on it. */
  fur: [0x5a489f, 0x8071d2, 0xc3b4f5],
  /** Its nightcap's satin, from the shade to its shine; and its wool brim. */
  satin: [0x2a2190, 0x4a3fd0, 0x8c84ff],
  wool: [0xd2b0a2, 0xf0dcc2, 0xfffdf4],
} as const;
