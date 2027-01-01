/** Who is in the clip: two of a party, and a stranger at the fountain. */
export const CAST = [
  {
    name: "Juno",
    id: "11111111-1111-4111-8111-111111111111",
    token: "clip-juno",
    character: "voltkit",
    avatar: "ea-avatar-053",
    party: true,
  },
  {
    name: "Miko",
    id: "22222222-2222-4222-8222-222222222222",
    token: "clip-miko",
    character: "auralynx",
    avatar: "ea-avatar-056",
    party: true,
  },
  {
    name: "Taro",
    id: "33333333-3333-4333-8333-333333333333",
    token: "clip-taro",
    character: "tidefin",
    avatar: "ea-avatar-055",
    party: false,
  },
] as const;
export type Player = (typeof CAST)[number];
