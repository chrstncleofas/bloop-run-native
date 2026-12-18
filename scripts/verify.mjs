// Typecheck, lint and tests in one command. Runs all three, then reports.
import { spawnSync } from 'node:child_process';

const steps = ['npx tsc --noEmit', 'npx expo lint', 'npx jest --ci'];
const failed = steps.filter((command) => {
  console.log(`\n> ${command}`);
  return spawnSync(command, { stdio: 'inherit', shell: true }).status !== 0;
});

console.log(failed.length ? `\nFAILED: ${failed.join(', ')}` : '\nAll checks passed.');
process.exit(failed.length ? 1 : 0);
