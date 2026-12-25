#!/usr/bin/env bash
# After the container's restart in round 6: the two duels at High again as whole pairs, then Overgrowth's pictures alone.
cd /tmp/claude-0/s/880914153974/scratchpad
M=mossloth,terradon,pangrove,lumoth
FROM=6 PERF_SECONDS=24 bash ft/frame-times/frame-times.sh now two ft-final 1 high duel:voltkit,cindrake,tidefin,lumoth duel:$M
PERF_SECONDS=24 bash ft/frame-times/frame-times.sh joined moves ft-over 8 low $M
echo REST DONE
