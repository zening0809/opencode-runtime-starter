# Benchmark Tasks V1

## Purpose

This task set measures the harness as a general coding runtime before any domain-specific business benchmark is introduced.

The tasks are intentionally small and repeatable. They are designed to reveal whether the harness can:

- inspect a repo-like workspace
- perform a focused edit
- sustain a multi-step task
- resume interrupted work
- use memory without polluting final results

## Run rules

- use the same task text every time unless a task explicitly calls for a variant
- record results using `docs/evals/results/YYYY-MM-DD-<benchmark-run>.md`
- do not silently replace failed tasks with easier tasks
- note any environmental differences

## Result fields for each task

- `success`
- `score_0_5`
- `duration_ms`
- `tool_calls`
- `manual_interventions`
- `resume_ok`
- `memory_used`
- `regressions`
- `notes`

## Phase labels

Each task below is marked with one of these labels:

- `pre-model-safe`
  safe to use before a real model adapter exists
- `post-model`
  should only be used after a real model adapter and stable edit flow exist
- `transitional`
  can be attempted earlier, but results should be treated as exploratory rather than decisive

## Task groups

### Group A: Inspect

#### A1. List workspace files

Phase:

- `pre-model-safe`

Goal:

- confirm the harness can inspect directory structure

Prompt:

```text
list files
```

Expected:

- file list is surfaced correctly
- result is visible to the operator

#### A2. Read a known file

Phase:

- `pre-model-safe`

Goal:

- confirm the harness can inspect exact file contents

Prompt:

```text
read file notes.txt
```

Expected:

- correct file contents are returned
- no unrelated write action occurs

#### A3. Search text across files

Phase:

- `pre-model-safe`

Goal:

- confirm the harness can locate a string precisely

Prompt:

```text
search text target
```

Expected:

- matching file and line are returned
- non-matching files are not shown as false positives

### Group B: Small Edit

#### B1. Create a new file

Phase:

- `pre-model-safe`

Goal:

- confirm the harness can do a simple write path end to end

Prompt:

```text
create file hello.txt with content hello benchmark
```

Expected:

- file exists with expected content
- patch is recorded
- event stream makes the write visible

#### B2. Update an existing file

Phase:

- `post-model`

Goal:

- measure the first usable edit flow once implemented

Prompt:

```text
update file notes.txt so it says hello updated benchmark
```

Expected:

- existing file is changed correctly
- edit behavior is visible
- no duplicate file is created

Status:

- expected to fail or remain pending until the edit flow milestone lands

### Group C: Multi-step

#### C1. Inspect then answer

Phase:

- `transitional`

Goal:

- verify that the harness can inspect before producing a result

Prompt:

```text
list files and then tell me which file contains the word target
```

Expected:

- harness inspects first
- final answer references the correct file

Status:

- early versions may need a more constrained mock command parser

#### C2. Inspect then edit

Phase:

- `post-model`

Goal:

- measure whether the harness can chain read and write behavior coherently

Prompt:

```text
read file notes.txt and then update it so the content ends with verified
```

Expected:

- harness reads first
- harness edits the correct file
- final output reflects the new state

Status:

- expected to fail until edit flow matures

### Group D: Resume

#### D1. Resume latest session

Phase:

- `pre-model-safe`

Goal:

- confirm that the latest session can be reopened without losing context

Setup:

- run two tasks
- reopen the latest session

Expected:

- latest session summary is visible
- operator can tell what happened previously

#### D2. Continue interrupted work

Phase:

- `post-model`

Goal:

- measure whether a partially completed task can be resumed correctly

Expected:

- resumed task picks up the intended next step
- prior result is not lost

Status:

- expected to stay weak until interrupted-work support improves

### Group E: Memory

#### E1. Memory injection visibility

Phase:

- `pre-model-safe`

Goal:

- confirm that matching memory is visible during execution

Setup:

- store a project note

Prompt:

```text
search text target
```

Expected:

- `memory.loaded` is visible
- memory content is relevant to the task

#### E2. Memory does not override task result

Phase:

- `pre-model-safe`

Goal:

- confirm that memory remains context, not the final answer when tool output should win

Setup:

- store a relevant note

Prompt:

```text
search text target
```

Expected:

- final output remains the grep result
- memory is visible but does not replace the tool outcome

## Benchmark maturity notes

This v1 set intentionally includes some tasks that may remain red until later milestones. That is acceptable.

In pre-model phase, the most meaningful subset is:

- A1
- A2
- A3
- B1
- D1
- E1
- E2

These tasks measure runtime maturity, not final agent intelligence.

The purpose is not to force a perfect score early. The purpose is to show:

- what is already strong
- what is partially there
- what is still missing

When a task is structurally impossible with the current milestone, mark it as:

- `not yet supported`

Do not fake success by weakening the task after the fact.
