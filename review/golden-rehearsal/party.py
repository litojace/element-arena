import sys
root=sys.argv[1]+'/'
def sub(f,*prs):
    s=open(root+f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:70]); s=s.replace(a,b)
    open(root+f,'w').write(s)
sub('packages/shared/src/spire-floor-set.ts',
('''  scale?: { power: number; armour: number };
''','''  scale?: { power: number; armour: number };
  /**
   * Echoes' damage against one, two, three and four raiders, on top of
   * `scale` and of the climb's own party numbers. Left out: those alone.
   */
  partyPower?: readonly [number, number, number, number];
'''),
('/** Seconds this party has for a floor, with',''' /** The set's numbers for this party (none: a climb's floors as they are). */
export const setScale = (
  set: Pick<SpireFloorSet, "scale" | "partyPower"> | undefined,
  partySize: number,
) => ({
  power:
    (set?.scale?.power ?? 1) *
    (set?.partyPower?.[Math.min(4, Math.max(1, partySize)) - 1] ?? 1),
  armour: set?.scale?.armour ?? 1,
});
/** Seconds this party has for a floor, with'''.lstrip()))
s=open(root+'apps/server/src/spire.ts').read()
a='''      const scale = spireScale(
        this.spire.state.floor,
        Math.max(1, this.raid.partySize),
      );
'''
assert s.count(a)==1
s=s.replace(a,'''      const partySize = Math.max(1, this.raid.partySize),
        scale = spireScale(this.spire.state.floor, partySize),
        set = setScale(this.floorSet, partySize);
''').replace('(this.floorSet?.scale?.power ?? 1)','set.power').replace('(this.floorSet?.scale?.armour ?? 1)','set.armour')
assert s.count('  setLimit,\n')==1; s=s.replace('  setLimit,\n','  setLimit,\n  setScale,\n')
open(root+'apps/server/src/spire.ts','w').write(s)
sub('packages/shared/src/spire-weekly.ts',
('/** The week as the room plays it (`playFloorSet`). */','''/** Hard against a party: three and four cover for each other too well. */
const HARD_PARTY_POWER = [1, 1, 1.15, 1.27] as const;
/** The week as the room plays it (`playFloorSet`). */'''),
('...(difficulty === "hard" ? { level: "hard" as const } : {}),','''...(difficulty === "hard"
      ? { level: "hard" as const, partyPower: HARD_PARTY_POWER }
      : {}),'''))
