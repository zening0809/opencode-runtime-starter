# opencode-runtime-starter

A minimal runtime-first harness starter built with TypeScript syntax, Node.js built-ins, and SQLite.

## Goals

- Keep the runtime core small and readable
- Persist sessions, turns, tool calls, patches, and memory notes
- Run with zero third-party dependencies
- Leave clear seams for future business-layer integration

## Commands

```bash
npm test
npm run demo
npm run tui
npm run tui -- --resume-latest
npm run remember -- --content "Use bun where possible"
npm run run -- --task "create file hello.txt with content hello world"
npm run inspect
```

## Progressive Manual Checks

These checkpoints are meant to be run in order. Each one verifies one completed slice of the project.

### M1: Single-Screen TUI

Launch the TUI and run one file-writing task:

```bash
cd /Users/zening/AI/opencode-runtime-starter
mkdir -p .sandbox-m1
npm run tui -- --workdir /Users/zening/AI/opencode-runtime-starter/.sandbox-m1
```

Inside the TUI, enter:

```text
create file hello.txt with content hello from tui
```

Expected:

- the event stream shows session start, tool start, tool finish, and session finish
- `hello.txt` is written under `.sandbox-m1`

### M2: Resume And Event Context

Store one memory note, create two sessions, then reopen the latest session summary:

```bash
cd /Users/zening/AI/opencode-runtime-starter
npm run remember -- --content "Prefer small focused files for resume latest"
npm run run -- --task "create file first.txt with content first session" --workdir /tmp/opencode-m2/work-one
npm run run -- --task "create file second.txt with content second session" --workdir /tmp/opencode-m2/work-two
npm run tui -- --resume-latest
```

Expected:

- the TUI shows `resume.latest ... status=completed`
- the latest task summary is visible on launch
- during fresh runs, the event stream shows `memory.loaded ...` and `patch.recorded ...`

### M3: Tool-Layer Repo Inspection

At this checkpoint, `read_file`, `list_files`, and `grep_text` are available through the mock-agent task parser and visible in the TUI event stream.

Run a TUI inspection check:

```bash
cd /Users/zening/AI/opencode-runtime-starter
root=$(mktemp -d /tmp/opencode-m3-manual-XXXXXX)
mkdir -p "$root/work/src"
printf 'search target lives here\n' > "$root/work/src/notes.txt"
printf 'export {}\n' > "$root/work/src/index.ts"
printf 'hello from manual read\n' > "$root/work/notes.txt"
printf 'list files\nread file notes.txt\nsearch text target\n/exit\n' | npm run tui -- --workdir "$root/work"
```

Expected:

- the event stream shows `tool.started list_files path="."`
- the event stream shows `tool.finished read_file status=completed output=hello from manual read`
- the event stream shows `tool.finished grep_text status=completed output=src/notes.txt:1:search target lives here`

## Planning Docs

- `AGENTS.md`
- `docs/2026-04-04-roadmap.md`
- `docs/2026-04-06-opencode-core-plus-openharness-boundaries.md`
- `docs/2026-04-04-m1-to-m3-implementation-plan.md`

## Evaluation Docs

- `docs/evals/eval-framework.md`
- `docs/evals/milestone-scorecard-template.md`
- `docs/evals/benchmark-tasks-v1.md`
- `docs/evals/claude-comparison-template.md`

Current evaluation phase:

- `pre-model`
- focus on milestone scorecards and `pre-model-safe` benchmark tasks
- do not use Claude Code comparison as a primary signal yet

## Current Scope

- Single runtime loop
- Mock agent adapter
- SQLite storage
- Minimal tool system
- File patch recording
- Memory note storage and retrieval
- Single-screen TUI operator console
- Read/list/grep tool primitives
- TUI-visible inspection flow for read/list/grep

## Not Included Yet

- Real model adapter
- Multi-agent orchestration
- MCP
- Web UI
- Internal system connectors
- natural-language editing flow beyond the current mock command patterns
