# Testing

1. `npm run verify` (typecheck, lint, tests). Add a test for every logic change or bug fix.
2. Play it: `npx expo start`, open port 8081 at 812x375 and 1024x768. Use real key presses,
   not only teleports: some bugs appear only while playing.
3. Changed imports or assets? Check the phone bundle too, not only web.
4. Restore any save data you changed while testing.
5. List what you could not test (real touch, audio, haptics, performance).
