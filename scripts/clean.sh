#!/bin/zsh

# React Native / Metro cleanup for macOS/zsh
# Usage: ./scripts/clean.sh

set -e

echo "Killing React Native/Metro processes..."
pkill -f "react-native|metro|node" || true

echo "Cleaning Metro caches..."
rm -rf "$TMPDIR/metro-"* "$TMPDIR/haste-"* || true

echo "Cleaning watchman (if installed)..."
watchman watch-del-all 2>/dev/null || true

echo "Cleaning node_modules/.cache (if exists)..."
rm -rf node_modules/.cache || true

echo "Done! Run 'npm run start' in a new terminal."

