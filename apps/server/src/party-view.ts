import type { Parties, Party } from "./party.js";
import type { PlazaWorld } from "./plaza.js";

// Each member stands on the others' Lobby stage in their saved look: the
// skin worn on the champion they picked, and their raid look (aura...).
export const partyView = (
  party: Party,
  parties: Parties,
  plaza: Pick<PlazaWorld, "hosts">,
) => ({
  code: party.code,
  leader: party.leader,
  members: party.members.map((m) => {
    const saved = parties.appearanceOf(m.id);
    const now = {
      ...(parties.isAway(m.id) ? { away: true } : {}),
      // At the Plaza: the others' bars show who is there with them.
      ...(plaza.hosts(m.id) ? { plaza: true } : {}),
    };
    return saved
      ? {
          ...m,
          skin: saved.looks[m.character] ?? null,
          look: saved.look,
          avatar: saved.avatar ?? null,
          ...(saved.den ? { den: saved.den } : {}),
          // The pet they take along stands beside them (docs/pets.md).
          ...(saved.pet ? { pet: saved.pet } : {}),
          ...(saved.rank ? { rank: saved.rank } : {}),
          title: saved.title,
          titleColor: saved.titleColor,
          ...now,
        }
      : { ...m, ...now };
  }),
  // The room the party plays in (the leader's), and who was invited.
  room: party.room ?? null,
  invites: parties.pending(party.code, Date.now()),
  privacy: party.privacy ?? "ask",
  listing: party.listing ? { plan: party.listing.plan } : null,
  ...(party.check
    ? {
        check: {
          until: party.check.until,
          answers: party.check.answers,
          done: !!party.check.done,
        },
      }
    : {}),
});
