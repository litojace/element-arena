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
brew install node@22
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
