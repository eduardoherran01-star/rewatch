#!/usr/bin/env bash
# Smoke test ReWatch in a real iOS Simulator runtime, without Apple signing.
set -euo pipefail
cd "$(dirname "$0")/.."
APP_PATH="build/ios/Build/Products/Debug-iphonesimulator/App.app"
test -d "$APP_PATH" || { echo "Missing built App.app"; exit 1; }

SIMULATOR_ID="$(node -e '
const cp=require("node:child_process");
const data=JSON.parse(cp.execFileSync("xcrun",["simctl","list","-j","devices","available"],{encoding:"utf8"}));
const candidates=Object.values(data.devices).flat().filter(x=>x.isAvailable!==false && /iPhone/.test(x.name));
const selected=candidates.find(x=>x.state==="Shutdown")||candidates[0];
if(!selected){console.error("No iPhone simulator runtime is installed");process.exit(1)}
process.stdout.write(selected.udid)
')"
echo "Testing on iOS simulator: $SIMULATOR_ID"
xcrun simctl boot "$SIMULATOR_ID" || true
cleanup() { xcrun simctl shutdown "$SIMULATOR_ID" >/dev/null 2>&1 || true; }
trap cleanup EXIT
xcrun simctl bootstatus "$SIMULATOR_ID" -b
xcrun simctl install "$SIMULATOR_ID" "$APP_PATH"
xcrun simctl launch "$SIMULATOR_ID" com.rewatch.app
sleep 5
mkdir -p build/ios/smoke
xcrun simctl io "$SIMULATOR_ID" screenshot build/ios/smoke/rewatch-launch.png
echo "ReWatch launch and screenshot succeeded."
