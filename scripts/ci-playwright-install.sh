#!/usr/bin/env bash
# Installs Playwright's Chromium and its system packages on a CI runner
# (.github/workflows/ci.yml calls it for the visual jobs).
#
# GitHub's ubuntu-24.04 image ships an apt source for packages.microsoft.com.
# That host sometimes answers 403, `apt-get update` then exits 100, and the
# install fails before any test runs (26 and 27 Nov 2026; a rerun always
# passed). The game uses no Microsoft package, so drop every apt source that
# points there, whatever its file is called (.list or deb822 .sources), and
# tolerate there being none.
#
# Each try has a time limit, so a dead connection can't hold a job for hours
# (on 23 Dec 2026 `apt-get update` went silent in main's full run until GitHub
# cancelled the job after six, which marked main red). Of 907 installs on 22
# and 23 Dec half took 25 s or less and 99 in 100 about 4 minutes, but a
# runner with a very slow line to Ubuntu's mirror took 17 and got there. So
# the limits grow, an hour in all: a short first one leaves a bad line early,
# and a slow one loses nothing, since apt keeps what it downloaded and goes on
# from that byte.
set -euo pipefail

APT_SOURCES=${APT_SOURCES:-/etc/apt/sources.list.d}
# The limit of each try (as `timeout` reads it).
read -ra LIMITS <<<"${INSTALL_LIMITS:-5m 15m 40m}"
# How long a try told to stop has before it is killed.
GRACE=${INSTALL_GRACE:-30s}

drop_microsoft_sources() {
  shopt -s nullglob
  echo "apt sources: $(ls "$APT_SOURCES" 2>/dev/null | tr '\n' ' ')"
  local f
  for f in "$APT_SOURCES"/*.list "$APT_SOURCES"/*.sources; do
    if grep -qs "packages\.microsoft\.com" "$f"; then
      echo "Removing apt source $f (packages.microsoft.com)"
      sudo rm -f "$f"
    fi
  done
}

# The system packages, then the browser, each within limit $1. The packages
# run as root from the start: `timeout` can only stop what it may signal, and
# `playwright install --with-deps` calls sudo by itself.
install_chromium() {
  sudo env "PATH=$PATH" timeout -k "$GRACE" "$1" \
    npx playwright install-deps chromium &&
    timeout -k "$GRACE" "$1" npx playwright install chromium
}

# What a try stopped halfway can leave: a dpkg still holding its lock, and
# packages unpacked but not set up. apt refuses to go on with either.
mend_packages() {
  sudo pkill -KILL -x "apt-get|dpkg" || true
  sudo timeout -k "$GRACE" 5m dpkg --force-confold --configure -a ||
    echo "dpkg --configure -a failed; trying the install all the same"
}

drop_microsoft_sources
for i in "${!LIMITS[@]}"; do
  status=0
  install_chromium "${LIMITS[$i]}" || status=$?
  if [ "$status" -eq 0 ]; then exit 0; fi
  # 124: `timeout` stopped it; 137: it had to kill it.
  echo "playwright install: try $((i + 1)) of ${#LIMITS[@]} failed (exit $status, limit ${LIMITS[$i]})"
  mend_packages
done
exit 1
