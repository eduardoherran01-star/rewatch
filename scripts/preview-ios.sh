#!/usr/bin/env bash
# Build the current ReWatch UI and open an iOS project for personal-device testing.
# Do not add App Groups or a Share Extension to a free Personal Team build.
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ "$(uname -s)" != "Darwin" ]]; then
  echo "Este comando debe ejecutarse en una Mac con Xcode." >&2
  exit 1
fi
for tool in node npm npx xcodebuild; do
  if ! command -v "$tool" >/dev/null 2>&1; then
    echo "Falta $tool. Instala Node.js 24+ y Xcode 27+ y vuelve a ejecutar." >&2
    exit 1
  fi
done
node_major="$(node -p 'process.versions.node.split(".")[0]')"
if (( node_major < 24 )); then
  echo "ReWatch requiere Node.js 24 o posterior (tienes $(node --version))." >&2
  exit 1
fi
xcode_version="$(xcodebuild -version)"
echo "$xcode_version"
xcode_major="$(printf '%s\n' "$xcode_version" | sed -nE 's/^Xcode ([0-9]+).*/\1/p')"
if [[ -z "$xcode_major" ]] || (( xcode_major < 27 )); then
  echo "Capacitor 9 requiere Xcode 27 o posterior." >&2
  exit 1
fi

npm install --no-audit --no-fund
npm test
npm run build:web
if [[ ! -d ios/App/App.xcodeproj ]]; then
  npx cap add ios --packagemanager SPM
fi
npx cap sync ios

echo ""
echo "✅ Proyecto iOS preparado. Xcode abrirá ReWatch."
echo "En Signing & Capabilities selecciona Automatically manage signing + tu Personal Team."
echo "Si aparece un conflicto, usa un Bundle Identifier único para tu prueba."
echo "Conecta tu iPhone, selecciona el dispositivo y pulsa Run (▶)."
echo "Esta versión de prueba NO integra todavía la extensión de compartir ni App Groups."
npx cap open ios
