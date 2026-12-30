#!/usr/bin/env bash
set -euo pipefail

# Open Bloodcast Software — Cross-Platform Native Build Script
# Requires Blood 0.0.26+ (`blood --version`) and Clang 16+ / platform SDKs (Wayland/XCB/wgpu-native on Linux).

BLOOD_BIN="${BLOOD_BIN:-$HOME/.local/blood/blood}"
if ! command -v "$BLOOD_BIN" >/dev/null 2>&1; then
  BLOOD_BIN="blood"
fi

echo "==> Checking workspace and running Blood unit tests..."
"$BLOOD_BIN" check
"$BLOOD_BIN" lint
"$BLOOD_BIN" test

echo "==> Cross-compilation commands (requires target sysroot + Clang 16+):"
echo "  Linux x86-64 (Vulkan):  $BLOOD_BIN build bloodcast_studio.main --target x86_64-unknown-linux-gnu -o dist/bloodcast-linux-x64"
echo "  Linux arm64  (Vulkan):  $BLOOD_BIN build bloodcast_studio.main --target aarch64-unknown-linux-gnu -o dist/bloodcast-linux-arm64"
echo "  macOS arm64  (Metal 3): $BLOOD_BIN build bloodcast_studio.main --target aarch64-apple-darwin -o dist/bloodcast-macos-arm64"
echo "  Windows x64  (D3D12):   $BLOOD_BIN build bloodcast_studio.main --target x86_64-pc-windows-msvc -o dist/bloodcast-win-x64.exe"
