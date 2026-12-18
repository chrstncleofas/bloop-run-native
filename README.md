# Reef Rascals

An original underwater side-scrolling platformer built with Expo SDK 58, React Native Skia, Reanimated, Gesture Handler, and Zustand.

## Features
- **Fixed-timestep 60Hz engine** (`src/engine/`) with pure TypeScript physics, swept anti-tunneling collision, coyote time, jump buffering, variable jump height, and swimming mechanics.
- **3 Seeded Stages:** Glow Meadows, Kelp Forest Rush, and Deep Rock Run culminating in a boss battle against **King Claw**.
- **Full Original Cast:** 5 playable heroes (Kiko, Puffy, Shelby, Zippy, Gilda) with unique perks, 3 ocean friends (Marlo, Pip, Coralina), 4 enemy types, and Gloom Maw.
- **Part-Based Skia Character Rig:** Squash and stretch, anticipation, follow-through, idle fidgets, swimming strokes, hurt/scared/win expressions, and a Reduce Motion accessibility toggle.
- **Offline & Private:** Zero ads, zero analytics, zero accounts, and local save persistence via AsyncStorage.

## Running Locally
```bash
npx expo start
```

## Running Checks
```bash
npx tsc --noEmit
npx expo lint
npm test
npx expo-doctor
```

## Building Android APK (EAS)
```bash
eas login
eas build -p android --profile preview
```
