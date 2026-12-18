// Prompt hook for Claude Code (UserPromptSubmit) and Gemini CLI (BeforeAgent).
// Adds a short reminder to each prompt. It reads and sends nothing else.
const gemini = process.argv.includes('--gemini');
const text = [
  'Follow docs/agents/workflow.md and coding-standards.md (skill: game-dev). Creative work: docs/agents/creativity.md.',
  `Report to Tian's World Studio (project bloop-run-native, source ${gemini ? 'gemini' : 'claude'}).`,
  'Keep characters and audio original. Run npm run verify before saying done. Do not commit unless asked.',
].join(' ');

console.log(
  gemini
    ? JSON.stringify({ hookSpecificOutput: { hookEventName: 'BeforeAgent', additionalContext: text } })
    : text
);
