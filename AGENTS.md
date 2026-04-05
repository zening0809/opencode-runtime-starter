# opencode-runtime-starter agent guide

This project is a runtime-first harness starter. The long-term target is a local TUI coding agent that can gradually approach Claude Code level capability, but development must stay incremental and human-testable.

## First reads

Before making changes, read these files in order:

1. `README.md`
2. `docs/2026-04-04-roadmap.md`
3. `docs/2026-04-06-opencode-core-plus-openharness-boundaries.md`
4. `docs/2026-04-04-m1-to-m3-implementation-plan.md`
5. `docs/evals/eval-framework.md` when doing evaluation or comparison work

## Current phase

Current milestone: `M3 - Minimal development tooling`

Already done:

- SQLite-backed runtime starter
- session / turn / tool_call / patch / memory_note persistence
- mock agent adapter
- minimal CLI flow
- baseline tests
- M1 single-screen TUI
- M2 complete:
  - memory and patch summaries in the event stream
  - latest-session resume mode
- M3 Task 6 complete:
  - `read_file`
  - `list_files`
- M3 Task 7 complete:
  - `grep_text`
- M3 Task 8 complete:
  - operator docs and manual checkpoints updated
- M3 Task 9 complete:
  - mock-agent routing for `read_file`, `list_files`, `grep_text`
  - TUI-visible tool input/output summaries for inspection tasks

Next task:

- improve the edit flow inside M3

## Working rules

- Keep the runtime core small and readable
- Prefer incremental delivery over broad rewrites
- Stop at milestone boundaries so the human can manually test
- After each completed milestone or explicit checkpoint, write a markdown report under `docs/milestones/`
- Do not jump ahead to multi-agent, MCP, or Web UI unless the current milestone is complete and accepted
- Preserve the boundary:
  - `src/runtime/**` owns runtime behavior
  - `src/adapters/**` owns storage and model adapters
  - `src/cli/**` owns operator entrypoints and TUI launching

## Manual checkpoint rule

After each milestone or sub-milestone:

- run tests
- run the manual command path described in the plan
- write or update a milestone report md that covers design intent, implemented scope, and test results
- report exactly what is ready for human testing
- do not silently continue into the next milestone

## Near-term target

The next target is a dialogue-style TUI with the first development-oriented tool expansion:

- top status bar
- center event stream
- bottom input line
- inspect files before editing them
- search text across files
- document operator flows clearly
- make inspection and editing feel like one continuous operator flow

It should be built as a single-screen operator console first, not a full pane-based terminal product.
