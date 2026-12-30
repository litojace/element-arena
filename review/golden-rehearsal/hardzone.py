import sys
f=sys.argv[1]+'/packages/shared/src/spire-weekly.ts'; s=open(f).read()
for a,b in [('const RULE_SCALE: ','''/** On Hard, what a zone's own floors ask on top of that: Echoes that play
 *  well are far harder on some floors than on others. */
const HARD_ZONE_SCALE: Partial<Record<number, Scale>> = {
  2: { power: 0.78, armour: 1.1 },
};
const RULE_SCALE: '''),('''    DIFFICULTY_SCALE[difficulty],
''','''    DIFFICULTY_SCALE[difficulty],
    (difficulty === "hard" && HARD_ZONE_SCALE[zone]) || EVEN,
''')]:
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
open(f,'w').write(s)
