# after golden is merged: the challenge's bots choose cards as spire-climb.ts's do
def sub(f,*prs):
    s=open(f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:70]); s=s.replace(a,b)
    open(f,'w').write(s)
sub('scripts/balance/spire-weekly.ts',
(''' * zones' and rules' own scales, to measure what they have to make up for.
''',''' * zones' and rules' own scales, to measure what they have to make up for.
 * SPIRE_WEEKLY_PICKS=person|random chooses the cards otherwise than taking the
 * first (card-pick.ts).
'''),
('import { delayWarnings } from "./reaction";','import { CARD_PICKS, pickCard, type CardPick } from "./card-pick";\nimport { delayWarnings } from "./reaction";'),
('/** A challenge still going','''const PICKS = (process.env.SPIRE_WEEKLY_PICKS ?? "first") as CardPick;
if (!CARD_PICKS.includes(PICKS))
  throw new Error(`SPIRE_WEEKLY_PICKS is one of ${CARD_PICKS.join(", ")}`);
/** A challenge still going'''),
('''    s = a.raid.spire!;
''','''    s = a.raid.spire!,
    pickDice = prng(seed * 977 + index * 13 + size);
'''),
('''    // Cards are taken at once: the first one, as a stand-in's are.
    if (a.phase === "intermission")
      for (const id of Object.keys(s.offers))
        if (s.offers[id]?.[0]) a.pickRite(id, s.offers[id][0]);
''','''    // Cards are taken at once.
    if (a.phase === "intermission")
      for (const id of Object.keys(s.offers)) {
        const offer = s.offers[id];
        if (offer?.length)
          a.pickRite(
            id,
            pickCard(PICKS, offer, s.blessings[id] ?? {}, pickDice),
          );
      }
'''))
