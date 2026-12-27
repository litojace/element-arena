#!/bin/bash
# snap.sh <tag>: a frozen copy of the branch's server, shared code and scripts
S=/tmp/claude-0/s/569699189147/scratchpad; R=/home/user/element-arena; D=$S/snap/$1; mkdir -p $D
rsync -a --delete --exclude node_modules --exclude apps/client $R/package.json $R/tsconfig.base.json $R/apps $R/packages $R/scripts $D/ 2>/dev/null || { cp -r $R/package.json $R/tsconfig.base.json $R/packages $R/scripts $D/; mkdir -p $D/apps; cp -r $R/apps/server $D/apps/; }
ln -sfn $R/node_modules $D/node_modules
