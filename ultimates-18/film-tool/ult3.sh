#!/bin/bash
# ult3.sh <port> <champion>...: each one's ultimate alone, close on 2.0's bodies in mv, from ult/plan.json (its court, place and frame):
# 1080x1080 (a 760x720 window, cut square: the game asks to turn a square one), 60 fps, no HUD, with its sound -> ult/<c>/<c>.mp4. LOOK=1: only pictures of its peaks -> ult/<c>/look.jpg
S=/tmp/claude-0/s/994232672153/scratchpad; export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome VISUAL_PORT=$1 PLAYER=0 ONLY=new; shift; cd $S/mv
for c in "$@"; do D=$S/ult/$c; mkdir -p $D; [ -z "$LOOK$NAMEAT" ] && [ -f $D/$c.mp4 ] && continue; export ROUND=$D/dump.json OUT=$D
  eval "$(python3 -c "
import json;p=json.load(open('$S/ult/plan.json'))['$c'];print('after=%s'%p.get('after',1.6),'; export COURT=%s FRAMES=\'%s\''%(p['court'],json.dumps({p['id']:{**{k:p[k] for k in('at','gap','aim','short','stride') if k in p},'path':[[t,x,y,w*760/720] for t,x,y,w in p['path']]}})))")"
  [ -n "$NAMEAT" ] || HERE=1115,400 SETTLE=3 AFTERS="{}" AFTER=$after npx tsx scripts/skill-sfx/zz-kit-dump.ts $c $D/dump.json > $D/dump.log 2>&1 || { echo "$c dump failed"; tail -3 $D/dump.log; continue; }
  read me foe from to cut named shots <<< $(python3 -c "
import json;d=json.load(open('$D/dump.json'));p=d['round']['picks'];k=d['skills'][0];plan=json.load(open('$S/ult/plan.json'))['$c'];q=plan['peaks'];print(p[0].capitalize(),p[1].capitalize(),k['from'],k['to'],min(k['to'],k['from']+plan.get('end',99)),k['pressed']+plan['named'],','.join('%.2f'%(k['pressed']+t) for t in q))")
  export NAMES="$me,$foe,Rival,Rival" VIEW=phone VIEWPORT=760x720 FPS=60
  # NAMEAT=.25: only where the name's bar stands that long after `named`, in the finished take's own match (dump.json).
  if [ -n "$NAMEAT" ]; then
    FONTS=1 SHOTS=$(python3 -c "print(round($named+$NAMEAT,2))") SCALE=1 OUT=$D/t npx playwright test --config scripts/pvp-video/playwright.config.ts zz-close.spec.ts --output=$S/ult/o-$c --trace off > $D/name.log 2>&1 || { echo "$c name failed"; continue; }
    python3 $S/bin/ultname.py $c; continue
  fi
  if [ -n "$LOOK" ]; then
    find $D -name 'shot-*' -delete
    FONTS=1 SHOTS=$shots SCALE=1 npx playwright test --config scripts/pvp-video/playwright.config.ts zz-close.spec.ts --output=$S/ult/o-$c --trace off > $D/film.log 2>&1 || { echo "$c look failed"; continue; }
    ffmpeg -y -loglevel error $(for t in ${shots//,/ }; do ls $D/shot-*.png; break; done | sort -V | sed 's/^/-i /') -filter_complex "[0]crop=720:720[a];[1]crop=720:720[b];[2]crop=720:720[c];[a][b][c]hstack=inputs=3" -q:v 3 $D/look.jpg; echo "$c looked"; continue
  fi
  npx playwright test --config scripts/skill-sfx/playwright.config.ts play-match.spec.ts --output=$S/ult/o-$c --trace off > $D/sound.log 2>&1 || { echo "$c sound failed"; continue; }
  NAMED=$named WARM=$from TO=$cut SCALE=1.5 npx playwright test --config scripts/pvp-video/playwright.config.ts zz-close.spec.ts --output=$S/ult/o-$c --trace off > $D/film.log 2>&1 || { echo "$c film failed"; continue; }
  $S/bin/ultcut.sh $c
done
