# bake-try.sh <sheets>: bake into a copy, so nothing that is filming reloads
S=/tmp/claude-0/s/942005895929/scratchpad; rm -rf $S/bk/scripts/sounds; cp -r /home/user/element-arena/scripts/sounds $S/bk/scripts/sounds
sed "s#/home/user/element-arena/scripts/sounds#$S/bk/scripts/sounds#; s#\$S/new#\$S/new-bk#" $S/bake.sh > $S/bake-bk.sh; bash $S/bake-bk.sh "$@"
