cd /home/user/element-arena; export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome; S=/tmp/claude-0/s/602880262297/scratchpad
sed 's/^    expect(await pageProblems/    expect.soft(await pageProblems/' tests/visual/comic-reading.ts > tests/visual/zz-reading.ts
python3 - <<'P'
s=open('tests/visual/story-comics-every.spec.ts').read()
s=s.replace('"./comic-reading"','"./zz-reading"').replace('expect(pages, ','expect.soft(pages, ')
s=s.replace('  if (id === "ch1.opening") continue;','  if (id === "ch1.opening") continue;\n  if (process.env.ONLY && !process.env.ONLY.split(",").includes(id)) continue;')
open('tests/visual/zz-every.spec.ts','w').write(s)
P
[ -n "$DESK" ] && perl -0pi -e "s/size: SMALLEST/size: { width: 1440, height: 900, phone: false }/; s/\{ lang: \"(vi|es)\", size: \{ width: (852|1440).*?\n//g" tests/visual/zz-every.spec.ts
timeout 1750 npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-every.spec.ts --trace off --workers=2 --reporter=list -g "$1" > $S/every.log 2>&1
sed 's/\x1b\[[0-9;]*[A-Za-z]//g' $S/every.log | grep -E "^\s+[0-9]+ (passed|failed|flaky)|[✓✘] |Error:|^\s+[-+] +\"" | awk '/Error:/{h=$0;next} /"/{print h " | " $0;next}{print}' | sed 's/ *Error: //' | sort | uniq -c
