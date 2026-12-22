#!/bin/bash
# g456.sh <4|5|6>: films of one group: first before and after on both courts, then the checks. A film in the list isn't made again.
S=/tmp/claude-0/s/215315732532/scratchpad; L=frostbite-lake; D=neon-rooftop; LIST=$S/clips/done456.txt; touch $LIST
case $1 in
4) G="fan:victory:rainbow-fan dreams:victory:sweet-dreams rocks:victory:rockslide-flex twins:victory:twin-spark feather:victory:feather-fall splash:victory:splashdown moon:victory:crescent-bow";;
5) G="balloon:victory:balloon-victory clock:victory:steamworks-victory disco:victory:disco-victory rocket:victory:festival-victory flowers:victory:garden-victory level:victory:retro-victory globe:victory:winter-victory cup:victory:trophy-victory";;
6) G="portal:entrance:portal-entrance cracker:entrance:festival-entrance flurry:entrance:winter-entrance key:entrance:steamworks-entrance";;
esac
pairs() { for x in $G; do n=${x%%:*}; p=${x#*:}
 echo "$n-$L-old 4183 $p $L CHAMPION=glacelle"; echo "$n-$L-new 4184 $p $L CHAMPION=glacelle"
 echo "$n-$D-old 4183 $p $D CHAMPION=lumoth"; echo "$n-$D-new 4184 $p $D CHAMPION=lumoth"; done; }
checks() { for x in $G; do n=${x%%:*}; p=${x#*:}
 echo "$n-two 4184 $p $L CHAMPION=voltkit BESIDE=170,60 HUD=1"; echo "$n-667 4184 $p $D CHAMPION=mossloth WIDTH=667 HEIGHT=375 HUD=1"
 echo "$n-852 4184 $p $D CHAMPION=terradon WIDTH=852 HEIGHT=393 HUD=1"; echo "$n-edge 4184 $p $L CHAMPION=terradon AT=60,220"; done; }
one() { n=$1; grep -qx "$n" $LIST && exit 0; rm -rf $S/clips/$n; $S/job.sh "$@"; [ "$(ls $S/clips/$n/frames 2>/dev/null | wc -l)" = 108 ] && echo $n >> $LIST; }
export -f one; export S LIST
pairs | xargs -P3 -I{} bash -c 'one {}'; echo "G$1 PAIRS" >> $S/clips/done.txt
checks | xargs -P3 -I{} bash -c 'one {}'; echo "G$1 CHECKS" >> $S/clips/done.txt
