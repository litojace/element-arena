# sheets.sh <battle|close> : lay out entrances and victories
. /tmp/claude-0/s/215315732532/scratchpad/env.sh
O=$S/pics/step1; z=""; n=""; [ $1 = close ] && { z="--zoom 1.8"; n="-close"; }
P="python3 scripts/effect-sheets/sheet.py $S/$1"; L="--labels $S/labels.json $z"
SKINS=voltkit-nova-vanguard,voltkit-sky-pirates,voltkit-hon-viet,voltkit-stars-stripes,voltkit-sun-dynasty,voltkit-wa-no-kokoro,voltkit-arirang,voltkit-hua-yun,voltkit-alma-mexicana,voltkit-stormcrown,voltkit-goldmend
$P $O/entrances$n-1.webp entrance $L --only galaxy-entrance,borealis-entrance,nova-entrance,portal-entrance,festival-entrance,winter-entrance,steamworks-entrance,seaside-entrance,smoke-entrance
$P $O/entrances$n-2.webp entrance $L --only comet-arrival,candy-entrance,retro-entrance,season-tide-entrance,season-ember-entrance,season-aurora-entrance,season-astral-entrance,garden-entrance,bubble-entrance
$P $O/entrances$n-3.webp entrance $L --only rainbow-entrance,lightning-strike,shadowstep,sunburst,firefall,mountainborn,riptide,dreamdrift,trails-end-entrance
$P $O/skins-landing$n.webp entrance $L --only $SKINS
[ "$2" = entrance ] && exit
$P $O/victories$n-1.webp victory $L --only meteor-finale,season-tide-victory,season-ember-victory,season-aurora-victory,season-astral-victory,festival-victory,garden-victory,meteor-victory,galaxy-victory
$P $O/victories$n-2.webp victory $L --only eclipse-finale,seaside-victory,steamworks-victory,candy-victory,trophy-victory,retro-victory,balloon-victory,disco-victory,winter-victory
$P $O/victories$n-3.webp victory $L --only borealis-victory,rainbow-fan,rockslide-flex,twin-spark,feather-fall,splashdown,crescent-bow,sweet-dreams
$P $O/skins-victory$n.webp victory $L --only $SKINS
