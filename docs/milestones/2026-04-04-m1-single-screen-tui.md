# M1: Single-Screen TUI

## Status

Complete

## Design intent

M1 establishes the first operator-facing surface without letting UI concerns take over the runtime.

The core design rule was:

- runtime emits lifecycle events
- TUI subscribes and renders those events
- terminal layout stays thin and replaceable

This keeps the execution model inside `src/runtime/**` and makes later UI changes possible without rewriting loop logic.

## Implemented scope

- added runtime event contracts for session, turn, tool, and finish lifecycle points
- added a small runtime event bus with `subscribe()`
- emitted lifecycle events from the runtime loop
- added a single-screen ANSI TUI with:
  - top status bar
  - center event stream
  - bottom prompt line
- added CLI `tui` entrypoint
- fixed scripted TUI execution so non-interactive runs exit cleanly without top-level-await warnings

## Key files

- `src/contracts/events.ts`
- `src/runtime/events.ts`
- `src/runtime/index.ts`
- `src/cli/tui.ts`
- `src/cli/main.ts`
- `tests/tui-m1.test.ts`

## Testing

Automated:

- `npm test`
- verified runtime event contract assertions
- verified ordered lifecycle event emission
- verified TUI frame rendering
- verified scripted CLI TUI execution without stderr warnings

Manual path used:

```bash
cd /Users/zening/AI/opencode-runtime-starter
npm run tui
```

Manual behavior expected:

- entering `create file hello.txt with content hello from tui`
- TUI shows session start, tool start, tool finish, and session finish
- file is written inside the selected workdir

## Constraints and simplifications

- no external TUI libraries
- no multi-pane layout
- no real model adapter yet
- only the existing mock-agent behaviors are supported

## Next step

Move to M2 so the event stream explains more than lifecycle:

- show injected memory
- show patch summaries
