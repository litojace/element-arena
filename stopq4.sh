while ! grep -q "b3 ffa human" /tmp/claude-0/s/569699189147/scratchpad/q4.log; do sleep 2; pgrep -f "/tmp/claude-0/s/569699189147/scratchpad/q4.sh" >/dev/null || exit; done
pkill -f "/tmp/claude-0/s/569699189147/scratchpad/q4.sh"; pkill -f "/tmp/claude-0/s/569699189147/scratchpad/rr.sh"; pkill -f "scripts/balance/round-robin.ts"
