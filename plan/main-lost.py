"""Lines main added since the base that the worktree lacks, but the joined trial has: likely lost here."""
import subprocess,collections,os
def sh(*a): return subprocess.run(a,capture_output=True).stdout.decode("utf-8","replace")
T="origin/claude/story-all-trial"
base=sh("git","merge-base","b2c9cbfe5","origin/main").strip()
o=set(sh("git","diff","--no-renames","--name-only",base,"b2c9cbfe5").split("\n")); m=set(sh("git","diff","--no-renames","--name-only",base,"origin/main").split("\n"))
def L(ref,p):
    t=sh("git","show",f"{ref}:{p}") if ref else (open(p,encoding="utf-8").read() if os.path.exists(p) else "")
    return collections.Counter(l.strip() for l in t.split("\n") if len(l.strip())>3)
for p in sorted(o&m):
    if not p or p.rsplit(".",1)[-1] not in("ts","css","md","json","mjs"): continue
    b,M,F,t=L(base,p),L("origin/main",p),L(None,p),L(T,p)
    lost=[l for l in M if M[l]>b[l] and not F[l] and t[l]]
    if lost: print("==",p); [print("   ",l[:150]) for l in lost[:14]]
