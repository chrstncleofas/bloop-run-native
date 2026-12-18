# Tian's World Studio

Project name: `bloop-run-native`.

- Start of a task: `report_agent_status` (source `claude` or `gemini`).
- Feature, bug or UX change: `get_missions` first, then `create_mission` with acceptance
  criteria. Skip for questions and tiny edits.
- Progress: `handoff_department_task` (planning, building, qa, done). Set `qaVerified`
  only after `testing.md` has passed.
- Never call `approve_mission`. Approval is the user's decision.
- If the tools are unavailable, say so once and carry on.
