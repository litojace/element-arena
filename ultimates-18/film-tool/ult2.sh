#!/bin/bash
# ult2.sh <port> <champion>...: each one's ultimate alone, close on 2.0's bodies in mv, from ult/plan.json (its court, place and frame):
# 1080x1080 (a 760x720 window, cut square: the game asks to turn a square one), 60 fps, no HUD, with its sound -> ult/<c>/<c>.mp4. LOOK=1: only pictures of its peaks -> ult/<c>/look.jpg
S=/tmp/claude-0/s/994232672153/scratchpad; export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome VISUAL_PORT=$1 PLAYER=0 ONLY=new; shift; cd $S/mv
for c in "$@"; do D=$S/ult/$c; mkdir -p $D; [ -z "$LOOK" ] && [ -f $D/$c.mp4 ] && continue; export ROUND=$D/dump.json OUT=$D
  eval "$(python3 -c "
import json;p=json.load(open('$S/ult/plan.json'))['$c'];print('export COURT=%s FRAMES=\'%s\''%(p['court'],json.dumps({p['id']:{**{k:p[k] for k in('x','y','at','gap','short') if k in p},'w':p['w']*760/720}})))")"
  HERE=1115,400 SETTLE=3 AFTERS="$(cat $S/close/afters.json)" npx tsx scripts/skill-sfx/zz-kit-dump.ts $c $D/dump.json > $D/dump.log 2>&1 || { echo "$c dump failed"; tail -3 $D/dump.log; continue; }
  read me foe from to cut shots <<< $(python3 -c "
import json;d=json.load(open('$D/dump.json'));p=d['round']['picks'];k=d['skills'][0];plan=json.load(open('$S/ult/plan.json'))['$c'];q=plan['peaks'];print(p[0].capitalize(),p[1].capitalize(),k['from'],k['to'],min(k['to'],k['from']+plan.get('end',99)),','.join('%.2f'%(k['pressed']+t) for t in q))")
  export NAMES="$me,$foe,Rival,Rival" VIEW=phone VIEWPORT=760x720 FPS=60
  if [ -n "$LOOK" ]; then
    find $D -name 'shot-*' -delete
    SHOTS=$shots SCALE=1 npx playwright test --config scripts/pvp-video/playwright.config.ts zz-close.spec.ts --output=$S/ult/o-$c --trace off > $D/film.log 2>&1 || { echo "$c look failed"; continue; }
    ffmpeg -y -loglevel error $(for t in ${shots//,/ }; do ls $D/shot-*.png; break; done | sort -V | sed 's/^/-i /') -filter_complex "[0]crop=720:720[a];[1]crop=720:720[b];[2]crop=720:720[c];[a][b][c]hstack=inputs=3" -q:v 3 $D/look.jpg; echo "$c looked"; continue
  fi
  npx playwright test --config scripts/skill-sfx/playwright.config.ts play-match.spec.ts --output=$S/ult/o-$c --trace off > $D/sound.log 2>&1 || { echo "$c sound failed"; continue; }
  WARM=$from TO=$cut SCALE=1.5 npx playwright test --config scripts/pvp-video/playwright.config.ts zz-close.spec.ts --output=$S/ult/o-$c --trace off > $D/film.log 2>&1 || { echo "$c film failed"; continue; }
  len=$(python3 -c "print($cut-$from)")
  ffmpeg -y -loglevel error -t $len -i $D/phone-60fps.mp4 -ss $from -t $len -i $D/new.wav -af "afade=t=in:d=0.03,afade=t=out:st=$(python3 -c "print($len-0.4)"):d=0.4" -vf crop=1080:1080 -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $D/$c.mp4 && echo "$c done $len s $(date -u +%H:%M)"
done
