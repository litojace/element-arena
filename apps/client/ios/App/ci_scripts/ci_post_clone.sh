#!/bin/bash
# Xcode Cloud runs this after it clones the repo, before it builds the app
# (it finds ci_scripts/ next to App.xcodeproj). The Xcode project needs what
# `npm run ios:build` makes on a Mac (docs/ios-app.md): the Capacitor
# packages in node_modules that CapApp-SPM/Package.swift points at, and the
# built game in App/App/public. Without them every Xcode Cloud build failed
# with "Could not resolve package dependencies" (Dec 2026).
#
# The app's settings (VITE_SERVER_URL, VITE_SITE_URL, VITE_SUPABASE_URL,
# VITE_SUPABASE_ANON_KEY, VITE_APPLE_SIGN_IN) come from the workflow's
# environment variables in App Store Connect; scripts/check-native-env.mjs
# stops the build with a clear message if one is missing.
set -euo pipefail

export HOMEBREW_NO_INSTALL_CLEANUP=1
export HOMEBREW_NO_AUTO_UPDATE=1
# One download at a time: fetching in parallel, brew once tripped over its
# own half-downloaded file and exited 1 with everything installed (22 Dec
# 2026), which stopped two builds before `npm ci`.
export HOMEBREW_DOWNLOAD_CONCURRENCY=1

# Whether Homebrew's own Node 22 (not another Node on the Mac) and its npm run.
node22_works() {
  local bin
  bin="$(brew --prefix node@22)/bin" || return 1
  case "$("$bin/node" --version)" in
    v22.*) PATH="$bin:$PATH" "$bin/npm" --version >/dev/null ;;
    *) return 1 ;;
  esac
}

# Installs Node 22, up to three tries. Judged by whether Node works, not by
# brew's exit code, which can be 1 after a complete install.
install_node22() {
  local try status
  for try in 1 2 3; do
    status=0
    brew install node@22 || status=$?
    if node22_works; then
      [ "$status" -eq 0 ] ||
        echo "warning: brew exited with code $status, but Node 22 works; going on."
      return 0
    fi
    echo "warning: try $try of 3: no working Node 22 after 'brew install node@22' (brew's exit code: $status)."
    [ "$try" -eq 3 ] || sleep 10
  done
  echo "error: ci_post_clone.sh could not install Node 22 with Homebrew in 3 tries. Brew's own messages are above." >&2
  return 1
}

install_node22
export PATH="$(brew --prefix node@22)/bin:$PATH"
node --version

cd "${CI_PRIMARY_REPOSITORY_PATH:-$(cd "$(dirname "$0")/../../../../.." && pwd)}"
npm ci --include=dev --no-audit --no-fund
npm run ios:build

# Xcode Cloud builds with automatic package resolution off, so the Swift
# packages' versions must be pinned in Package.resolved (committed under
# App.xcodeproj/project.xcworkspace/xcshareddata/swiftpm). Resolving here
# refreshes it if `cap sync` changed Package.swift (a Capacitor update); if
# Xcode refuses, the committed file is used as it is.
xcodebuild -resolvePackageDependencies -project apps/client/ios/App/App.xcodeproj ||
  echo "warning: package resolution failed; building with the committed Package.resolved"
