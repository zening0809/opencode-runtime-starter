# M2 Task 4: Memory And Patch Stream

## Status

Complete checkpoint inside M2

## Design intent

M2 Task 4 makes the TUI more explainable. The goal is not just to show that the runtime finished, but to show:

- what prior memory was injected into the run
- what file change summary came out of the tool execution

The design stayed consistent with M1:

- runtime emits richer events
- TUI only formats and renders them

## Implemented scope

- extended runtime event contracts with:
  - `memory.loaded`
  - `patch.recorded`
- emitted memory summary before the first agent step when related notes exist
- emitted patch summary after tool execution records patches
- rendered both event types in the TUI event stream
- hardened TUI loop behavior for EOF/scripted input so automated tests can drive it safely

## Key files

- `src/contracts/events.ts`
- `src/runtime/index.ts`
- `src/cli/tui.ts`
- `tests/tui-m1.test.ts`

## Testing

Automated:

- `npm test`
- verified event contract coverage includes memory and patch events
- verified runtime event order now includes `patch.recorded`
- verified TUI output contains memory summary and patch summary lines

Manual path used:

```bash
cd /Users/zening/AI/opencode-runtime-starter
npm run remember -- --content "Prefer small focused files for hello from tui"
npm run tui
```

Manual behavior expected:

- entering `create file hello.txt with content hello from tui`
- TUI shows `memory.loaded ...`
- TUI shows `patch.recorded hello.txt created`

Observed scripted verification:

- `stderr` was empty
- the file was written successfully
- the captured TUI output included both memory and patch lines

## Constraints and simplifications

- memory retrieval is still simple keyword matching
- patch output is still a one-line summary, not a diff view
- session history/resume is still not implemented

## Next step

Continue with M2 Task 5:

- add latest-session lookup in storage
- add `--resume-latest` to TUI
- render a previous-session summary on launch
