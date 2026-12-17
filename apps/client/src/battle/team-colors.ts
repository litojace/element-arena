/**
 * The two sides of a team match on the canvas: Blue team (team 0) and Red
 * team (team 1). The same values as Poster's --team-blue and --team-red
 * (themes/poster/tokens.css), which the screens read; one colour per team
 * wherever it shows (owner, 16 Dec 2026; tests/unit/team-colors.test.ts
 * keeps the two equal).
 */
export const TEAM_COLOR: readonly [blue: number, red: number] = [
  0x5ab0ff, 0xff5d6c,
];

/** A team's colour on the canvas (anything but 1 is Blue team). */
export const teamColor = (team: number) => TEAM_COLOR[team === 1 ? 1 : 0];
