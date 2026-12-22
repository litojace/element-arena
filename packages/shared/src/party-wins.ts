/**
 * Winning with a friend: what counts as having taken part in the win.
 * The game server measures it (apps/server/src/party-wins.ts) and the
 * database pays; the client only shows it.
 */
export const PARTY_WIN = {
  /**
   * The part of a fair share of the party's damage a raider must deal by
   * their own hand: a fifth, so 10% of it in a pair and 5% in a party of
   * four. Low enough for a new player beside a veteran, and more than an
   * idle passenger deals.
   */
  fairShare: 0.2,
} as const;

/**
 * Whether a raider dealt enough of the party's damage to have taken part.
 * `own` leaves out what a stand-in bot dealt for them; `party` is everyone's,
 * stand-ins included.
 */
export const tookPart = (dealt: {
  own: number;
  party: number;
  partySize: number;
}) =>
  dealt.own > 0 &&
  dealt.own * dealt.partySize >= dealt.party * PARTY_WIN.fairShare;
