# SpongeBob Run

A personal, fan-made underwater side-scrolling platformer for Android, iOS and the web.
Walk, jump and swim through three stages while staying ahead of whatever is chasing you.

**Developed by Christian Cleofas**

> This is an unofficial fan project for personal use. SpongeBob SquarePants and its
> characters belong to Nickelodeon (Paramount). This project is not affiliated with or
> endorsed by them, and it is not meant to be published or distributed.

## Screenshots

![Gameplay in Stage 1](docs/screenshots/gameplay.gif)

| Main menu | Stage select |
| --- | --- |
| ![Main menu](docs/screenshots/menu.png) | ![Stage select](docs/screenshots/levels.png) |
| **Shop** | **In game** |
| ![Character shop](docs/screenshots/shop.png) | ![Stage 1 gameplay](docs/screenshots/gameplay.png) |

Captured from the web build at a phone-sized landscape window.

## How to play

| Action | Touch | Keyboard (web) |
| --- | --- | --- |
| Start | Press JUMP | Space, Up or W |
| Walk | Automatic | Automatic |
| Jump / swim up | Press JUMP | Space, Up or W |
| Jump higher / keep rising | Hold JUMP | Hold the key |
| Sink in water | Let go | Let go |
| Bubble jump | Press again in mid-air | Press again in mid-air |
| Pause | PAUSE button | P |

Each stage has three stars: collect all 3 shells, beat the target time, and take no hits.

## Features

- **3 stages:** Jellyfish Fields, Kelp Forest Rush and Rock Bottom Run, which ends in a boss fight
- **5 playable characters**, each with its own perk, unlocked in the shop
- **Forgiving play:** a pit fall costs one heart, and checkpoints keep your progress
- **Feedback:** pickup combos, on-screen callouts, stage stars and first-stage coaching
- **Animated loading screen** and menu transitions, with a Reduce Motion setting
- **Offline:** no ads, analytics or accounts; progress is saved on the device

## Tech stack

| Area | Tool |
| --- | --- |
| Framework | Expo SDK 58, React Native 0.88, React 19 |
| Language | TypeScript (strict) |
| Navigation | Expo Router |
| Rendering | React Native Skia |
| Animation | Reanimated 4 |
| Touch input | React Native Gesture Handler |
| State and saves | Zustand, AsyncStorage |
| Audio and feedback | expo-audio, expo-haptics |
| Tests and lint | Jest (jest-expo), ESLint |
| Builds | EAS Build |

## Project layout

```
src/
  app/         screens (Expo Router)
  engine/      game rules in pure TypeScript, fixed 60 Hz
  render/      Skia drawing
  input/       touch controls
  content/     levels, characters, tuning numbers
  components/  shared UI
  store/       saved progress
docs/          plans, rules for AI agents, prompts (start at docs/README.md)
scripts/       checks, APK build, icon generator
```

## Run it

```bash
npm install
npx expo start
```

## Check it

```bash
npm run verify     # typecheck, lint and tests
npx expo-doctor    # dependency and config diagnosis
```

## Build the Android APK

```powershell
.\scripts\build-apk.ps1
```

This signs in to Expo if needed and runs the `preview` profile in `eas.json`. The APK
targets ARM phones, so it does not run on x86 emulators.
