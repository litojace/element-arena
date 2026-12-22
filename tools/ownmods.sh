#!/bin/bash
# ownmods.sh <worktree>: node_modules of its own, the packages linked from the main checkout but @arena/* from the worktree.
R=/home/user/element-arena; W=$1; rm -f $W/node_modules $W/apps/client/node_modules; mkdir -p $W/node_modules/@arena $W/apps/client/node_modules
for e in $R/node_modules/* $R/node_modules/.bin $R/node_modules/.package-lock.json; do b=$(basename $e); [ $b = @arena ] || ln -s $e $W/node_modules/$b; done
for p in client:apps/client server:apps/server shared:packages/shared; do ln -s ../../${p#*:} $W/node_modules/@arena/${p%%:*}; done
for e in $R/apps/client/node_modules/*; do ln -s $e $W/apps/client/node_modules/$(basename $e); done
