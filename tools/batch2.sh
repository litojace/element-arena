S=/tmp/claude-0/s/541283528308/scratchpad; V=mystowl-oracle; G=voltkit-goldmend
bash $S/lob.sh 'gold-in-a=voltkit-goldmend:entrance:a;gold-win-a=voltkit-goldmend:victory:a' $S/lobby 2
F=""; for d in today a b; do F+="void-in-$d=$V:entrance:$d;void-win-$d=$V:victory:$d;gold-in-$d=$G:entrance:$d;gold-win-$d=$G:victory:$d;"; done
for l in sun-dynasty hon-viet; do F+="$l-in=voltkit-$l:entrance:today;$l-win=voltkit-$l:victory:today;"; done
AT=320,360 $S/films.sh classic $S/clear "$F" 3 > $S/clear.log; echo done >> $S/clear.log
F=""; for d in a b; do F+="void-in-$d=tidefin-moontide:entrance:$d;void-win-$d=cindrake-sunforged:victory:$d;gold-in-$d=tidefin-goldmend:entrance:$d;gold-win-$d=lumoth-goldmend:victory:$d;"; done
AT=330,500 $S/films.sh neon-rooftop $S/dark "$F" 3 > $S/dark.log; echo done >> $S/dark.log
