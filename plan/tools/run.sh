# soft/run.sh <log name> [grep]: every wrong page of chapter 7's comics, in all RUNS, none stopping its test.
set -u
cd /home/user/element-arena
S=/tmp/claude-0/s/537488956241/scratchpad
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
sed -e 's/    expect(await pageProblems/    expect.soft(await pageProblems/' -e 's/      expect(await bubbleProblemsAtOtherWidths/      expect.soft(await bubbleProblemsAtOtherWidths/' -e 's/if (info) await snap/if (info \&\& process.env.VISUAL_SHOTS) await snap/' tests/visual/comic-reading.ts > tests/visual/zz-c7-reading.ts
sed -e 's#"./comic-reading"#"./zz-c7-reading"#' tests/visual/story-comics-every.spec.ts > tests/visual/zz-c7-every.spec.ts
COMIC_WIDTHS=${COMIC_WIDTHS:-0.96,0.98,1.02} npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-c7-every.spec.ts -g "${2:-ch7}" --trace off --workers=3 --reporter=line --output $S/vis7 > $S/$1.log 2>&1
echo "exit $?" >> $S/$1.log
rm -f tests/visual/zz-c7-every.spec.ts tests/visual/zz-c7-reading.ts
