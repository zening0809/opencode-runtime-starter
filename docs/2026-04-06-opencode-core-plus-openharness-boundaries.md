# Why This Starter Should Use OpenCode Core And OpenHarness Boundaries

## Purpose

This note exists to keep future design decisions consistent after context switches.

The question is not which project is "better". The question is which parts of each project are a better fit for `opencode-runtime-starter`, whose current goal is:

- keep the runtime core small and readable
- support gradual manual testing
- leave room for future runtime changes
- grow into a TUI-first local coding harness

## Short answer

Use `opencode` as the primary reference for the runtime core.

Use `OpenHarness` as a secondary reference for boundary naming and later platform expansion.

Do not copy either project wholesale.

## Why

`opencode` is more suitable for the current phase because its design is centered on the execution runtime:

- session as the main unit of orchestration
- a loop that repeatedly resolves tools, executes them, and continues
- persistent structured history
- permission and patch tracking tied to runtime flow
- resume as context reconstruction, not UI state recovery

This matches the current starter direction:

- `src/runtime/**` owns runtime behavior
- `src/adapters/**` owns storage and model seams
- `src/cli/**` owns operator entrypoints

`OpenHarness` is more suitable as a reference for later platform boundaries because it names the outer layers clearly:

- `engine`
- `tools`
- `permissions`
- `memory`
- `prompts`
- `ui`
- `coordinator`
- `plugins`
- `mcp`

That naming is useful once the starter grows beyond a small kernel, but introducing all of those layers early would pull the project into platform work before the runtime core is stable.

## Comparative fit

### OpenCode

Best parts to learn from:

- runtime-first architecture
- session-centered orchestration
- structured persistence for session state
- resume and fork semantics
- patch and snapshot thinking
- permission checks inside the execution loop

Costs:

- broad codebase
- many concerns already integrated
- harder to copy selectively unless the core boundaries are understood first

### OpenHarness

Best parts to learn from:

- clear subsystem naming
- explicit separation between engine, tools, permissions, memory, prompts, UI, and coordinator
- obvious platform expansion points
- easier to explain to future agents at a high level

Costs:

- already product-shaped rather than kernel-shaped
- includes many surfaces that the starter does not need yet
- easier to overbuild too early

## Recommended rule for this project

### Copy from OpenCode in spirit

When designing these areas, bias toward `opencode`:

- runtime loop
- session model
- turn model
- resume and history reconstruction
- permission interception
- patch recording
- storage-backed execution state
- later subtask and fork behavior

### Copy from OpenHarness in naming and future layering

When naming outer boundaries and writing docs, bias toward `OpenHarness`:

- `runtime` is effectively the future `engine`
- `tool` maps cleanly to `tools`
- `permission` maps cleanly to `permissions`
- `memory` stays a distinct boundary
- `cli/tui` is the early form of `ui`
- `contracts` is the early seam for protocol and event types

Later, if the project grows enough, those boundaries can be made more explicit without changing the core philosophy.

## Recommended project shape

### Current shape

Keep the current top-level structure:

```text
src/
  cli/
  contracts/
  runtime/
  adapters/
```

This is still the right level of complexity for the current milestone range.

### Next shape after M4 to M6

As the runtime grows, refine the inside of `src/runtime/` first rather than adding many new top-level packages:

```text
src/
  cli/
    tui/
  contracts/
    events/
  runtime/
    session/
    loop/
    tool/
    permission/
    patch/
    memory/
    prompt/
  adapters/
    llm/
    storage/
```

This keeps the project runtime-first while making the core easier to evolve.

### Later shape after M7 to M9

Only after the real model adapter, permission flow, memory policy, and multi-step execution are stable should the project consider broader outer layers:

```text
src/
  cli/
  contracts/
  runtime/
  adapters/
  prompts/
  plugins/
  integrations/
```

Even then, `runtime` should remain the center of gravity.

## What not to import early

Do not early-adopt these just because `OpenHarness` or `opencode` already has them:

- multi-agent coordinator
- plugin runtime
- MCP client layer
- channel integrations
- complex pane-based UI
- remote bridge sessions
- business-system connectors

These are expansion layers, not prerequisites for a good harness core.

## Decision guide for future work

When choosing between the two references, use this rule:

- if the change affects how a task executes, resumes, persists, or calls tools, look at `opencode`
- if the change affects how a capability should be named, grouped, or documented at the platform edge, look at `OpenHarness`

## Practical implication for the current roadmap

For the next few milestones, the project should continue to evolve like this:

1. Improve the edit flow inside the existing runtime and TUI
2. Add a real model adapter without changing the core execution ownership
3. Add permission and memory policy inside `src/runtime/**`
4. Only then decide whether any `OpenHarness`-style outer boundary should become a first-class module

## Final recommendation

For this starter, the right strategy is:

- `OpenCode for runtime mechanics`
- `OpenHarness for boundary vocabulary`
- `starter discipline for scope control`

That keeps the project small enough to iterate, but structured enough to grow into a real harness.
