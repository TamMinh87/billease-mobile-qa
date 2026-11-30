#!/usr/bin/env bash
# Install the BillEase Play Store build (split APKs) on the connected device/emulator.
# Usage: scripts/install-android-app.sh [path/to/app.apks]   (default: apps/billease.apks)
set -euo pipefail

APKS="${1:-${ANDROID_APKS_PATH:-apps/billease.apks}}"
ADB="${ANDROID_HOME:-$HOME/Library/Android/sdk}/platform-tools/adb"
adb_() { "$ADB" ${ANDROID_UDID:+-s "$ANDROID_UDID"} "$@"; }

[[ -f "$APKS" ]] || { echo "APK bundle not found: $APKS" >&2; exit 1; }

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
unzip -q "$APKS" '*.apk' -d "$WORK"

# Verify the publisher signature before installing (expects First Digital Finance Corp).
APKSIGNER="$(ls -d "${ANDROID_HOME:-$HOME/Library/Android/sdk}"/build-tools/*/apksigner | tail -1)"
if [[ -x "$APKSIGNER" ]]; then
  "$APKSIGNER" verify --print-certs "$WORK/base.apk" 2>/dev/null | grep -q "O=First Digital Finance Corporation" \
    || { echo "base.apk is not signed by First Digital Finance Corporation. Aborting." >&2; exit 1; }
fi

ABI="$(adb_ shell getprop ro.product.cpu.abi | tr -d '\r' | tr '-' '_')"
DENSITY="$(adb_ shell wm density | awk '/Physical/{print $3}' | tr -d '\r')"
if   (( DENSITY >= 560 )); then DPI=xxxhdpi
elif (( DENSITY >= 400 )); then DPI=xxhdpi
elif (( DENSITY >= 280 )); then DPI=xhdpi
elif (( DENSITY >= 200 )); then DPI=hdpi
else DPI=mdpi; fi

SPLITS=("$WORK/base.apk")
for s in "split_config.${ABI}.apk" "split_config.en.apk" "split_config.${DPI}.apk"; do
  [[ -f "$WORK/$s" ]] && SPLITS+=("$WORK/$s") || echo "warning: $s not in bundle, skipping" >&2
done

echo "Installing on ABI=$ABI density=$DENSITY ($DPI): ${#SPLITS[@]} APKs"
adb_ install-multiple -r "${SPLITS[@]}"
adb_ shell dumpsys package ph.billeasev2.mobile | grep -m1 versionName
