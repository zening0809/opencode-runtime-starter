# M2: TUI Session Usability

## Status

Complete

## Design intent

M2 makes the single-screen TUI usable across sessions instead of only within one fresh run.

The milestone had two goals:

- show more execution context during a live run
- let the operator reopen the latest completed session summary on startup

The architecture remained the same as M1:

- runtime owns state and event production
- storage owns persistence and resume lookups
- TUI only renders the data it receives

## Implemented scope

- added `memory.loaded` event emission and rendering
- added `patch.recorded` event emission and rendering
- added `getLatestSession()` to storage
- added `resumeLatest` support to the TUI startup path
- added CLI support for `npm run tui -- --resume-latest`

## Key files

- `src/contracts/events.ts`
- `src/runtime/index.ts`
- `src/adapters/storage/sqlite.ts`
- `src/cli/tui.ts`
- `src/cli/main.ts`
- `tests/tui-m1.test.ts`

## Testing

Automated:

- `npm test`
- verified event contracts include memory and patch events
- verified runtime event ordering includes patch recording
- verified TUI output includes memory and patch lines
- verified storage returns the latest session
- verified TUI can render a latest-session summary on startup

Manual path used:

```bash
cd /Users/zening/AI/opencode-runtime-starter
npm run remember -- --content "Prefer small focused files for resume latest"
npm run run -- --task "create file first.txt with content first session" --workdir /tmp/opencode-m2/work-one
npm run run -- --task "create file second.txt with content second session" --workdir /tmp/opencode-m2/work-two
npm run tui -- --resume-latest
```

Scripted verification observations:

- `stderr` was empty
- `resume.latest ... status=completed` was shown on startup
- `resume.task create file second.txt with content second session` was shown
- both `first.txt` and `second.txt` were written in separate session workdirs

## Constraints and simplifications

- resume mode only shows the latest session summary, not a full history browser
- memory retrieval is still simple text matching
- patch output is still a one-line summary

## Next step

Start M3:

- add `read_file`
- add `list_files`
- begin moving from demo tasks to repo-inspection tasks
