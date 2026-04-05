# M3 Task 9: Operator-Visible Inspection Flow

## Status

Complete checkpoint inside M3

## Design intent

This task closes the gap between implemented tools and actual operator experience.

The reference direction came from `opencode-dev`:

- tool activity should surface both input and output
- inspection tools should feel distinct from write tools

Instead of adding a larger UI system, this task kept the existing event-stream model and made it carry more useful tool detail.

## Reference points

Relevant local references used from `/Users/zening/AI/opencode-dev`:

- `packages/opencode/src/cli/cmd/tui/util/transcript.ts`
  - tool transcript formatting includes both input and output
- `packages/opencode/src/cli/cmd/run.ts`
  - inspection tools such as `read`, `list`, and `grep` are treated as first-class operator actions

## Implemented scope

- added mock-agent routing for:
  - `read file <path>`
  - `list files`
  - `search text <query>`
- changed TUI tool event formatting so:
  - `tool.started` shows input summary
  - `tool.finished` shows output summary
  - `session.finished` shows output summary
- fixed mock-agent priority so completed tool results are not overwritten by memory output

## Key files

- `src/adapters/llm/mock.ts`
- `src/cli/tui.ts`
- `tests/tui-m1.test.ts`

## Testing

Automated:

- `npm test`
- verified runtime can complete read, list, and grep tasks through mock-agent task parsing
- verified TUI shows read-only tool outputs
- verified loaded memory notes do not override completed inspection results

Manual path used:

```bash
cd /Users/zening/AI/opencode-runtime-starter
root=$(mktemp -d /tmp/opencode-m3-inspect-visible-XXXXXX)
mkdir -p "$root/work/src"
printf 'search target lives here\n' > "$root/work/src/notes.txt"
node --experimental-strip-types src/cli/main.ts remember --content 'Prefer small focused files for search tasks'
printf 'search text target\n/exit\n' | node --experimental-strip-types src/cli/main.ts tui --workdir "$root/work"
```

Observed result:

- `memory.loaded ...` remained visible
- `tool.started grep_text query="target"` was visible
- `tool.finished grep_text status=completed output=src/notes.txt:1:search target lives here` was visible
- the final session output stayed on the grep result instead of falling back to memory text

## Constraints and simplifications

- command recognition is still pattern-based, not full natural-language intent parsing
- tool output is summarized inline, not shown in a dedicated detail panel
- write/edit behavior is still less ergonomic than read/list/grep

## Next step

Continue M3 by improving the edit path:

- make existing-file updates feel less awkward than the current `create file ... with content ...` pattern
- keep tool input/output visibility consistent with the new inspection flow
