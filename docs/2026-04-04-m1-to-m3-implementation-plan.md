# M1 to M3 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a dialogue-style TUI and the minimum session usability and tool coverage needed to manually test the harness step by step.

**Architecture:** Keep one runtime core and add a thin terminal presenter around it. The TUI should observe runtime events instead of owning runtime logic, so later layouts can change without rewriting loop behavior. Deliver one milestone at a time and stop at each checkpoint for human testing.

**Tech Stack:** Node.js built-ins, TypeScript syntax, SQLite via `node:sqlite`, terminal rendering with ANSI control sequences first

---

## File structure

- Create: `src/contracts/events.ts`
  Runtime-to-TUI event contracts
- Create: `src/runtime/events.ts`
  Small event emitter or subscription layer
- Create: `src/cli/tui.ts`
  Single-screen terminal UI
- Modify: `src/runtime/index.ts`
  Publish events during loop execution
- Modify: `src/cli/main.ts`
  Add `tui` command
- Create: `tests/tui-m1.test.ts`
  M1 behavior coverage
- Create: `tests/runtime-tools-m3.test.ts`
  M3 tool coverage
- Modify: `README.md`
  Add TUI manual test commands

## Milestone execution rule

- Complete `M1`
- stop and report manual test steps
- only after human approval continue to `M2`
- only after human approval continue to `M3`

## M1: Single-screen TUI

### Task 1: Define runtime event contracts

**Files:**

- Create: `src/contracts/events.ts`
- Test: `tests/tui-m1.test.ts`

- [x] **Step 1: Write the failing test**

Create a test that expects runtime events for session start, tool start, tool finish, and session finish.

- [x] **Step 2: Run test to verify it fails**

Run:

```bash
npm test
```

Expected:

- fail because `src/contracts/events.ts` and the runtime event surface do not exist yet

- [x] **Step 3: Write minimal implementation**

Add a small event contract file with explicit event names and payload shapes:

- `session.started`
- `turn.started`
- `tool.started`
- `tool.finished`
- `session.finished`

- [x] **Step 4: Run test to verify it passes**

Run:

```bash
npm test
```

Expected:

- the new event-contract test passes

- [ ] **Step 5: Commit**

```bash
git add src/contracts/events.ts tests/tui-m1.test.ts
git commit -m "Define runtime event contracts for TUI milestone"
```

### Task 2: Publish events from the runtime loop

**Files:**

- Create: `src/runtime/events.ts`
- Modify: `src/runtime/index.ts`
- Test: `tests/tui-m1.test.ts`

- [x] **Step 1: Write the failing test**

Extend the test to subscribe to runtime events and assert event order for a one-tool session.

- [x] **Step 2: Run test to verify it fails**

Run:

```bash
npm test
```

Expected:

- fail because runtime does not emit or expose events yet

- [x] **Step 3: Write minimal implementation**

Add:

- a subscribe function on the runtime
- an internal event publisher
- event emission around session start, turn start, tool start, tool finish, session finish

- [x] **Step 4: Run test to verify it passes**

Run:

```bash
npm test
```

Expected:

- event-order test passes

- [ ] **Step 5: Commit**

```bash
git add src/runtime/events.ts src/runtime/index.ts tests/tui-m1.test.ts
git commit -m "Emit runtime lifecycle events for TUI rendering"
```

### Task 3: Add a minimal ANSI-rendered TUI

**Files:**

- Create: `src/cli/tui.ts`
- Modify: `src/cli/main.ts`
- Test: `tests/tui-m1.test.ts`

- [x] **Step 1: Write the failing test**

Add a test that launches the TUI presenter in a non-interactive mode and asserts that it renders:

- a status bar
- an event line
- a prompt marker

- [x] **Step 2: Run test to verify it fails**

Run:

```bash
npm test
```

Expected:

- fail because no TUI entrypoint exists

- [x] **Step 3: Write minimal implementation**

Create a single-screen TUI with:

- top line status
- scrolling event output area
- bottom prompt line

Use ANSI escape sequences only. Do not add external terminal UI libraries in M1.

- [x] **Step 4: Run test to verify it passes**

Run:

```bash
npm test
```

Expected:

- TUI render test passes

- [x] **Step 5: Manual checkpoint**

Run:

```bash
node --experimental-strip-types src/cli/main.ts tui
```

Expected:

- terminal opens a single-screen interface
- entering one task triggers a session
- output shows session start, tool call, and completion

- [ ] **Step 6: Commit**

```bash
git add src/cli/tui.ts src/cli/main.ts tests/tui-m1.test.ts
git commit -m "Add single-screen TUI for runtime operator flow"
```

## M2: TUI session usability

### Task 4: Surface memory and patch events in the stream

**Files:**

- Modify: `src/runtime/index.ts`
- Modify: `src/cli/tui.ts`
- Test: `tests/tui-m1.test.ts`

- [x] **Step 1: Write the failing test**

Add a test expecting memory-injection lines and patch-summary lines in the rendered event stream.

- [x] **Step 2: Run test to verify it fails**

Run:

```bash
npm test
```

Expected:

- fail because these event lines are not rendered yet

- [x] **Step 3: Write minimal implementation**

Emit and render:

- memory note summary before the first agent step
- patch summary after tool completion

- [x] **Step 4: Run test to verify it passes**

Run:

```bash
npm test
```

Expected:

- new stream assertions pass

- [x] **Step 5: Manual checkpoint**

Run:

```bash
npm run remember -- --content "Prefer small focused files"
node --experimental-strip-types src/cli/main.ts tui
```

Expected:

- TUI visibly shows memory injection
- TUI visibly shows changed file summary

- [ ] **Step 6: Commit**

```bash
git add src/runtime/index.ts src/cli/tui.ts tests/tui-m1.test.ts
git commit -m "Show memory and patch summaries in TUI event stream"
```

### Task 5: Add latest-session reopening

**Files:**

- Modify: `src/adapters/storage/sqlite.ts`
- Modify: `src/cli/tui.ts`
- Test: `tests/tui-m1.test.ts`

- [x] **Step 1: Write the failing test**

Add a test expecting the TUI to load and display the latest session summary when launched with a resume flag.

- [x] **Step 2: Run test to verify it fails**

Run:

```bash
npm test
```

Expected:

- fail because storage and TUI do not support latest-session lookup

- [x] **Step 3: Write minimal implementation**

Add:

- a `getLatestSession()` storage method
- a `--resume-latest` TUI mode

- [x] **Step 4: Run test to verify it passes**

Run:

```bash
npm test
```

Expected:

- latest-session test passes

- [ ] **Step 5: Commit**

```bash
git add src/adapters/storage/sqlite.ts src/cli/tui.ts tests/tui-m1.test.ts
git commit -m "Add latest session reopen flow to TUI"
```

## M3: Minimal development tooling

### Task 6: Add read and list tools

**Files:**

- Modify: `src/runtime/tool/builtin.ts`
- Create: `tests/runtime-tools-m3.test.ts`

- [x] **Step 1: Write the failing test**

Add tests for:

- reading an existing file
- listing files in the workdir

- [x] **Step 2: Run test to verify it fails**

Run:

```bash
npm test
```

Expected:

- fail because `read_file` and `list_files` do not exist

- [x] **Step 3: Write minimal implementation**

Add `read_file` and `list_files` built-in tools with workdir boundary checks.

- [x] **Step 4: Run test to verify it passes**

Run:

```bash
npm test
```

Expected:

- tool tests pass

- [ ] **Step 5: Commit**

```bash
git add src/runtime/tool/builtin.ts tests/runtime-tools-m3.test.ts
git commit -m "Add read and list tools for development tasks"
```

### Task 7: Add grep tool

**Files:**

- Modify: `src/runtime/tool/builtin.ts`
- Modify: `tests/runtime-tools-m3.test.ts`

- [x] **Step 1: Write the failing test**

Add a test for searching plain text across files in the current workdir.

- [x] **Step 2: Run test to verify it fails**

Run:

```bash
npm test
```

Expected:

- fail because `grep_text` does not exist

- [x] **Step 3: Write minimal implementation**

Add a simple recursive text search tool suitable for small directories.

- [x] **Step 4: Run test to verify it passes**

Run:

```bash
npm test
```

Expected:

- grep tool test passes

- [x] **Step 5: Manual checkpoint**

Run:

```bash
node --experimental-strip-types src/cli/main.ts tui
```

Expected:

- user can trigger tasks that inspect files, not only create them

- [ ] **Step 6: Commit**

```bash
git add src/runtime/tool/builtin.ts tests/runtime-tools-m3.test.ts
git commit -m "Add grep tool for small-repo inspection"
```

### Task 8: Update project docs for operator use

**Files:**

- Modify: `README.md`
- Modify: `docs/2026-04-04-roadmap.md`

- [x] **Step 1: Write the failing test**

No code test required. This is a docs task.

- [x] **Step 2: Write minimal documentation**

Update README with:

- TUI launch command
- M1 manual test
- M2 manual test
- M3 manual test

- [x] **Step 3: Verify documentation accuracy**

Run:

```bash
npm test
node --experimental-strip-types src/cli/main.ts tui
```

Expected:

- commands in README match the real system

- [ ] **Step 4: Commit**

```bash
git add README.md docs/2026-04-04-roadmap.md
git commit -m "Document progressive operator workflow for TUI milestones"
```
