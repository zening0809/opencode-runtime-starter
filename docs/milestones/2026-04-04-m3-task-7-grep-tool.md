# M3 Task 7: Grep Tool

## Status

Complete checkpoint inside M3

## Design intent

This task adds the first search primitive to the runtime.

The goal was to keep the implementation small and predictable:

- recursive search across files in the workdir
- plain text matching only
- readable line-oriented output

The tool is intentionally simple so it can support early repo inspection tasks without introducing ignore engines, regex modes, or indexing complexity.

## Implemented scope

- added `grep_text`
- recursive search walks files under the selected workdir path
- output format is `path:line:content`
- results are read-only and return empty `patches`

## Key files

- `src/runtime/tool/builtin.ts`
- `tests/runtime-tools-m3.test.ts`

## Testing

Automated:

- `npm test`
- verified `grep_text` finds a matching file and omits non-matching files
- verified all prior runtime and TUI tests still pass

Manual path used:

```bash
cd /Users/zening/AI/opencode-runtime-starter
root=$(mktemp -d /tmp/opencode-m3-task7-XXXXXX)
mkdir -p "$root/work/src"
printf 'runtime starter demo\n' > "$root/work/README.md"
printf 'search target lives here\n' > "$root/work/src/notes.txt"
printf 'no match\n' > "$root/work/src/other.txt"
WORKDIR="$root/work" node --experimental-strip-types --input-type=module <<'EOF'
import { executeTool } from './src/runtime/tool/builtin.ts'
const workdir = process.env.WORKDIR
const result = executeTool('grep_text', { query: 'target' }, { workdir })
console.log(JSON.stringify({ workdir, result }, null, 2))
EOF
```

Observed result:

- output was `src/notes.txt:1:search target lives here`
- non-matching files were not included

## Constraints and simplifications

- plain substring matching only
- no ignore rules
- no binary-file detection
- not wired into the mock agent task parser yet

## Next step

Continue with M3 Task 8:

- update README and operator docs
- make milestone test commands easier for a human to follow
