# Alemeno Frontend Internship Assignment

Android Native App (React Native) for custom marker detection and extraction.

## What this app does

- Opens live back-camera preview.
- Uses high resolution camera format (2000 to 3000 px photo side where available).
- Captures frames and applies marker validation logic.
- Applies orientation correction and exports processed marker crops.
- Collects exactly 20 processed outputs and displays them in app.
- Ensures output image size is fixed at `300x300`.

## Tech stack

- React Native (CLI, TypeScript)
- `react-native-vision-camera` for camera access
- `@bam.tech/react-native-image-resizer` for standard output sizing/rotation
- `react-native-safe-area-context` for safe layout

## Reset Environment (if Metro/React Native issues)

```sh
# Kill processes and clean caches (safe for zsh/macOS)
pkill -f "react-native|metro|node" || true
rm -rf "$TMPDIR/metro-"* "$TMPDIR/haste-"* || true

# Optional: Install watchman for better file watching
# brew install watchman

# Or use the script:
chmod +x scripts/clean.sh
./scripts/clean.sh
```

## Run locally

```sh
npm install
npm run start
npm run android
```


## Build debug APK

```sh
npm run build:apk:debug
```

APK location:

- `android/app/build/outputs/apk/debug/app-debug.apk`

## Submission zip

```sh
npm run zip:submission
```

Zip location:

- `../AlemenoMarkerScanner-submission.zip`

## Architecture and workflow docs

- `docs/ARCHITECTURE.md`
- `docs/WORKFLOW.md`
- `docs/APPROACH.md`
- `docs/MARKER_SPEC.md`

## Important implementation note

The project is organized with a clean detector/processor split so you can directly swap the current detector with an OpenCV-based contour detector for stricter geometric validation against your final printed marker set (for strict production scoring).
