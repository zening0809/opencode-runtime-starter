# M3 Task 8: Operator Docs Update

## Status

Complete checkpoint inside M3

## Design intent

This task aligns the operator documentation with the actual state of the project.

The main goal was accuracy:

- keep the manual test path easy to follow
- clearly separate what works in the TUI today from what only works at the tool layer
- make future context switches cheaper by pointing humans and agents at the same checkpoints

## Implemented scope

- updated `README.md` with progressive manual checks for M1, M2, and M3
- documented the current M3 limitation that repo-inspection tools are implemented but not yet routed through the mock-agent task parser
- updated the roadmap so M3 is marked `in progress` instead of overstating completion

## Key files

- `README.md`
- `docs/2026-04-04-roadmap.md`

## Testing

Verification run:

- `npm test`
- existing test suite still passes after docs changes
- documented commands were checked against completed milestone notes and current runtime behavior

Documentation outcome:

- README now provides step-by-step commands for M1, M2, and M3 manual checks
- roadmap now reflects that M3 has delivered tool primitives but still has an operator-flow gap

## Constraints and simplifications

- this task does not change runtime behavior
- docs intentionally avoid claiming that TUI can already drive read/list/grep tasks through the mock agent

## Next step

Close the remaining M3 gap:

- route development tools into an operator-visible flow
- improve how read-only tool input and output are surfaced in the TUI
