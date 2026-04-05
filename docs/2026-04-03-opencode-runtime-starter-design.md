# OpenCode Runtime Starter Design

## Goal

Build a runtime-first starter project that is small enough to rewrite confidently but complete enough to demonstrate the core harness loop.

## MVP

- Persist `sessions`, `turns`, `tool_calls`, `patches`, and `memory_notes`
- Run a single runtime loop against a mock agent adapter
- Execute a minimal built-in tool set
- Record file changes as patch summaries
- Retrieve relevant memory notes before each run

## Boundaries

- `src/runtime/**` owns runtime behavior
- `src/adapters/**` owns storage and future model adapters
- `src/cli/**` is only a thin entrypoint
- Business-layer integrations are intentionally out of scope

## Future Extension Points

- Replace mock agent adapter with a real model adapter
- Add richer patch diffs
- Add project-level and user-level memory scopes
- Add approval workflows and business event hooks
