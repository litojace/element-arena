/**
 * Where the Void Knights' rune seal sits behind the fighter (skin-fx.ts
 * `runeSeal`), in rig units: SEAL_ACROSS behind the head across the screen
 * (seen in profile) and SEAL_BELOW_HEAD_TOP below the head top. The Goldmend
 * back halo shares the place (owner, 15 Dec: "chuyển xuống chỗ vòng Void";
 * goldmend-fx.ts `haloCentre`), so both read from here.
 */
export const SEAL_ACROSS = 26;
/** That distance for a head whose back reaches `headBack` further than it. */
export const sealAcross = ({ headBack = 0 }: { headBack?: number }) =>
  SEAL_ACROSS + headBack;
export const SEAL_BELOW_HEAD_TOP = 18;
