# M3 Task 6: Read And List Tools

## Status

Complete checkpoint inside M3

## Design intent

M3 starts the shift from a demo runtime toward a development-oriented runtime.

This task keeps the scope narrow:

- add file inspection primitives
- avoid changing agent behavior yet

The goal is to make the tool layer capable before teaching the mock agent or TUI workflows to use those capabilities.

## Implemented scope

- added `read_file`
- added `list_files`
- both tools reuse the existing workdir boundary enforcement
- both tools return read-only results with empty `patches`

## Key files

- `src/runtime/tool/builtin.ts`
- `tests/runtime-tools-m3.test.ts`

## Testing

Automated:

- `npm test`
- verified `read_file` returns file contents
- verified `list_files` returns relative paths from the workdir
- verified existing runtime and TUI tests still pass

Manual path used:

```bash
cd /Users/zening/AI/opencode-runtime-starter
root=$(mktemp -d /tmp/opencode-m3-task6-XXXXXX)
mkdir -p "$root/work/src"
printf 'hello from manual read\n' > "$root/work/notes.txt"
printf 'export {}\n' > "$root/work/src/index.ts"
WORKDIR="$root/work" node --experimental-strip-types --input-type=module <<'EOF'
import { executeTool } from './src/runtime/tool/builtin.ts'
const workdir = process.env.WORKDIR
const read = executeTool('read_file', { path: 'notes.txt' }, { workdir })
const listed = executeTool('list_files', {}, { workdir })
console.log(JSON.stringify({ workdir, read, listed }, null, 2))
EOF
```

Observed result:

- `read.output` returned the file contents
- `listed.output` returned `notes.txt` and `src/index.ts`

## Constraints and simplifications

- these tools are not wired into the mock agent task parser yet
- TUI does not yet have dedicated formatting for these read-only tools
- directory listing is recursive and simple; there are no ignore rules yet

## Next step

Continue with M3 Task 7:

- add `grep_text`
- keep the implementation suitable for small local directories
