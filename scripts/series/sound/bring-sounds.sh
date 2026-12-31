#!/usr/bin/env bash
# Puts the films' sound files back in their places. They live in the private
# repository litojace/tussletails-film-sounds, because ElevenLabs' terms don't
# allow a sound effect to be made available as a single file and this
# repository is public. Git ignores them here: never commit one.
#
#   git clone --depth 1 https://github.com/litojace/tussletails-film-sounds ../tussletails-film-sounds
#   bash scripts/series/sound/bring-sounds.sh [folder of the clone]
#
# A file that is already here and differs is left alone and named.
set -euo pipefail
here=$(cd "$(dirname "$0")/../../.." && pwd)
from=$(cd "${1:-$here/../tussletails-film-sounds}" && pwd)
brought=0 differ=0
while read -r hash path; do
  if [ -e "$here/$path" ]; then
    cmp -s "$from/$path" "$here/$path" || {
      echo "differs, left alone: $path"
      differ=$((differ + 1))
    }
    continue
  fi
  [ "$(git hash-object "$from/$path")" = "$hash" ] || {
    echo "not the file the manifest names: $path" >&2
    exit 1
  }
  mkdir -p "$(dirname "$here/$path")"
  cp "$from/$path" "$here/$path"
  brought=$((brought + 1))
done < "$from/MANIFEST.txt"
echo "brought $brought, differing $differ"
