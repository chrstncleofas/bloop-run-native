# Bloop Run - Implementation Plan (Phase 0)

## 1. Environment and Compatibility Check

- **Node.js:** v24.22.1 (verified locally)
- **npm:** 11.5.2 (verified locally)
- **Git:** 2.55.0 (verified locally)
- **Framework:** Latest stable Expo SDK via `npx create-expo-app@latest` with Expo Router and TypeScript strict mode.
- **Core Libraries (installed via `npx expo install`):**
  - `@shopify/react-native-skia`: Included in Expo Go (`inExpoGo: true` in Expo SDK docs). Supports `Canvas`, `Picture`, and `Skia.PictureRecorder()` for zero-React-rerender 2D rendering.
  - `react-native-reanimated`: Included in Expo Go. Used for `SharedValue` and `useFrameCallback` / frame loop coordination.
  - `react-native-gesture-handler`: Included in Expo Go. Used for multi-touch controls (simultaneous left/right + jump/swim).
  - `expo-audio`: Included in Expo Go. Replaces deprecated `expo-av` for sound effects (`createAudioPlayer` / `useAudioPlayer`).
  - `expo-haptics`, `expo-screen-orientation`, `expo-keep-awake`, `@react-native-async-storage/async-storage`: All included in Expo Go.
  - `zustand`: Pure JS state management for menu, shop, progress, and settings only (never per-frame game state).
  - `jest-expo` / `jest`: Unit and integration testing for engine, level generation, store, and animation state selection.
- **Expo Go vs Development Build:** All selected libraries are supported in Expo Go for rapid testing, and `eas.json` will also be configured with a `preview` profile for standalone Android APK builds.

## 2. Architecture

```text
src/
  app/         Expo Router screens only: index (title), levels, game, shop, gallery, settings
  engine/      Pure TypeScript (NO React/RN/Skia imports): types, physics, collision, levelGen, enemies, boss, chaser, step()
  render/      Skia drawing functions & Canvas wrapper reading engine + animation state via PictureRecorder
  animation/   Part-based character rig, state machine, easing, particles (pure functions of state & time)
  input/       Multi-touch gesture handler controls + safe area layout
  store/       Zustand store for progress, shop, settings, save/load & schema migration via AsyncStorage
  content/     Typed data for levels, characters, friends, enemies, boss, and physics tuning constants
  audio/       Sound & haptics manager triggered by engine events (respects mute & settings)
```

### Non-Negotiable Rules
1. `src/engine/` has zero React, React Native, or Skia imports. It emits typed events (`jump`, `swim`, `coin`, `stomp`, `hurt`, `die`, `checkpoint`, `powerup`, `roar`, `win`, `boss_hit`, `boss_defeat`).
2. Fixed timestep: 60 steps/sec (`FIXED_DT = 1000 / 60`). Frame delta is clamped (`MAX_FRAME_DT = 100ms`) so long frames never cause tunneling.
3. No React re-renders per frame during gameplay. Rendering uses `Skia.PictureRecorder()` into a Reanimated `SharedValue<SkPicture>` consumed by `<Picture>` inside `<Canvas>`, with pre-allocated `SkPaint` and `SkPath` objects.
4. Only entities and tiles within the camera viewport (`800x448` logical coordinates, scaled with letterboxing) are drawn.

## 3. Game Design and Tuning

- **Logical Viewport:** `800 x 448`, tile size `32`, `14` rows, `GROUND = 12`.
- **Physics (per 60Hz step):**
  - Gravity `0.55`, Max fall `11`, Jump velocity `-11`, Top run speed `3.5`, Coyote time `7` steps, Jump buffer `8` steps, Variable jump height (`vy < -3.5` cut on release).
  - Swimming: Gravity `0.16`, Max fall `1.8`, Top speed `2.2`, Stroke impulse `-4.6` on press or `-0.3` upward acceleration while held (capped at `-3.0`).
- **Levels:**
  1. **Glow Meadows:** 130 tiles, gentle chaser (`0.80`), 1 water zone.
  2. **Kelp Forest Rush:** 190 tiles, faster chaser (`1.10`), 2 water zones, jellyfish.
  3. **Deep Rock Run:** 250 tiles, fast chaser (`1.40`), 3 water zones, ends in boss arena against **King Claw** (3 HP; exit gate opens on defeat).
- **Cast (All Original):**
  - Playable: Bloop (0, start, none), Puffy (30, L1, glide), Shelby (60, L2, start shield), Zippy (90, L2, +20% speed), Gilda (130, L3, +15% jump).
  - Friends: Marlo (octopus shopkeeper/mentor), Pip (nervous shrimp at checkpoints), Coralina (seahorse explorer at level start/end).
  - Enemies & Bosses: Crabs (stompable), Urchins (hazard), Jellyfish (drifting hazard), Darting Eel (warns then lunges), King Claw (boss), Gloom Maw (chaser).

## 4. Phased Execution Plan

- **Phase 1:** Scaffold Expo app with `create-expo-app@latest`, install dependencies with `npx expo install`, configure landscape orientation, Expo Router screens, ESLint, TypeScript strict, and Jest (`jest-expo`).
- **Phase 2:** Pure TypeScript engine (`physics`, `collision`, `swimming`, `step`) + unit tests (jump height, coyote time, no tunneling, perks).
- **Phase 3:** Skia rendering (`Canvas` + `PictureRecorder`), letterboxed camera, multi-touch controls, one playable test level.
- **Phase 4:** Seeded level generator, enemies (crab, urchin, jellyfish, eel), Gloom Maw chaser, checkpoints, power-ups + tests (determinism, beatability, shield).
- **Phase 5:** King Claw boss fight (intro roar, charge, hop, hit, rage at 1 HP, defeat + gate open) + tests.
- **Phase 6:** Zustand store, AsyncStorage persistence + schema migration, shop, character selection, perks + tests (double purchase, corrupt save).
- **Phase 7:** Part-based character rig, all animation states & transitions, friends (Marlo, Pip, Coralina), gallery screen + animation state tests.
- **Phase 8:** World effects (parallax, swaying plants, light rays, bubbles, ripples, splash, dust, sparkles, screen shake, reduce motion), generated WAV audio effects, haptics, performance pass.
- **Phase 9:** App icon, adaptive icon, splash screen, `eas.json` (`preview` APK profile), `README.md`, `docs/product/ASSETS.md`, store listing & privacy policy drafts.
