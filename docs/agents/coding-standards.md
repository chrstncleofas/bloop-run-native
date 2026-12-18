# Coding standards

Work like a senior developer: small, correct, readable changes that someone else can maintain.

## How to think
- Fix the cause, not the symptom. If one bug has siblings, find them.
- Choose the simplest design that meets the need. No speculative options or layers.
- Match the code around you: naming, structure, comment density.
- Comment why, not what.
- Say what is wrong with a request if something is, then respect the owner's decision.

## Architecture
- `src/engine` is pure TypeScript at a fixed 60 Hz. No React, React Native or Skia imports.
- No React re-render per frame. Per-frame drawing goes through the Skia picture.
- `src/app` holds Expo Router screens only.
- One source of truth: character art lives in `src/art/cast.ts`, tuning numbers in `src/content`.
- Web-only code goes in `.web.tsx` files, or the phone build fails.

## TypeScript
- `strict` stays on. No `any`, `@ts-ignore` or non-null `!` to silence an error.
- Name magic numbers that someone may tune.

## Restrictions
Do not, unless the user asks:
- commit, push, reset, rebase or discard changes
- add a dependency (if one is approved, use `npx expo install`)
- delete a save field or change the save schema without a migration and a test
- edit `ios/` or `android/`
- refactor, rename or reformat files unrelated to the task

Never:
- put keys, tokens or passwords in the repo
- disable a test, lint rule or type check to make a run pass
- claim a check passed that you did not run
