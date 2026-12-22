import re
def res(f,picks):
    s=open(f).read(); it=iter(picks)
    s=re.sub(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',lambda m:(lambda p:p(m[1],m[2]) if callable(p) else p)(next(it)),s,flags=re.S)
    assert next(it,None) is None; open(f,'w').write(s)
res('apps/client/src/story/world/trail/painted/inputs.json',[lambda a,b:b])
res('apps/client/src/story/world/world-map-view.ts',[
 '''  o: Pick<WorldData, "state" | "catalog"> & { read: ReadonlySet<string> },\n''',
 '''  o: WorldData & {
    leave: WorldLeave;
    offline: boolean;
    champion?: CharacterId;
    /** The comics read (comics-read.ts). */
    read: ReadonlySet<string>;
''',lambda a,b:a])
f='apps/client/src/story/world/world-map-view.ts'; s=open(f).read()
a='''          s.state,
          read,
'''; assert s.count(a)==1; open(f,'w').write(s.replace(a,'''          s.state,
          o.read,
'''))
def specs(a,b):
    a=a.replace('''/**
 * A player part way through chapter 1: three stages won, one with every
 * star. In the Notebook (FRIENDS below), every state of a friendship.
 */
''','')
    i=a.index("const STATE"); j=a.index("/**\n * Chapter 1 won once"); a=a[:i]+a[j:]
    k=a.index("const FRIENDS = buildStoryState("); e=a.index(");\n\n/** The Notebook's friends",k)
    a=a[:k]+'''const FRIENDS = stateOf(
  ["c1-s2", "c1-t4", "c1-t5", "c1-t8", "c1-t8"].reduce(
    (p, stageId, i) =>
      progressWith(p, {
        stageId,
        stars: 1,
        champion: i === 3 ? "wombolder" : "pangrove",
      }),
    NO_STORY_PROGRESS,
  ),
'''+a[e:]
    return b+a
res('tests/visual/story-map.spec.ts',['  NO_STORY_PROGRESS,\n  buildStoryState,\n  progressWith,\n  type StoryProgress,\n',specs])
