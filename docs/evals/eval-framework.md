# Harness Evaluation Framework

## Purpose

This framework exists so the project can be evaluated in a consistent way as it grows from a starter runtime into a real coding harness.

It answers three different questions at three different stages:

1. Is the current milestone actually complete and stable
2. Is the harness improving on a fixed task set over time
3. How does the harness compare to Claude Code on the same task set

The framework is intentionally staged. Early on, milestone scoring matters more than external comparison. Later, benchmark trend data matters more than gut feel. Only after the harness has a stable edit flow and recovery model should Claude Code comparison become a primary decision tool.

## Evaluation phases

### Phase A: Pre-model

Use this phase while the project is still running on a mock adapter or deterministic task parser.

This phase measures:

- runtime structure quality
- tool flow quality
- TUI observability
- resume behavior
- memory behavior

This phase does **not** meaningfully measure:

- natural-language task understanding
- open-ended planning quality
- realistic model-driven edit quality
- final parity with Claude Code

Allowed evaluation layers in this phase:

- milestone scoring
- benchmark runs on pre-model-safe tasks

Do not use Claude Code comparison as a primary quality signal in this phase.

### Phase B: Post-model

Use this phase after a real model adapter exists and the harness can complete both inspection and edit tasks through the normal operator flow.

This phase measures:

- model-driven task completion
- edit reliability
- multi-step behavior
- recovery under real model output
- comparative product quality against Claude Code

## Evaluation layers

### Layer 1: Milestone Scoring

Use this after each milestone or explicit checkpoint.

Goal:

- confirm that the promised capability was delivered
- confirm that the capability is understandable and testable
- catch regressions before moving to the next milestone

Output file:

- `docs/evals/results/YYYY-MM-DD-<milestone>-score.md`

Template:

- `docs/evals/milestone-scorecard-template.md`

### Layer 2: Fixed Benchmark Runs

Use this once multiple milestones have landed and the harness can perform a stable set of repeated tasks.

Goal:

- measure progress over time on the same tasks
- separate real harness improvement from anecdotal wins
- identify weak areas such as resume, memory, or multi-step work

Output file:

- `docs/evals/results/YYYY-MM-DD-<benchmark-run>.md`

Task set:

- `docs/evals/benchmark-tasks-v1.md`

Phase note:

- in pre-model phase, only run tasks explicitly marked `pre-model-safe`
- in post-model phase, run the full supported set

### Layer 3: Claude Code Comparison

Use this only after the harness has:

- stable inspection flow
- basic edit flow
- repeatable resume behavior
- fixed benchmark results across multiple runs
- a real model adapter

Goal:

- compare the harness with Claude Code on the same tasks
- identify where the gap comes from:
  - runtime design
  - tool surface
  - prompt / model behavior
  - recovery / memory design

Template:

- `docs/evals/claude-comparison-template.md`

## Core evaluation dimensions

These dimensions are reused across milestone scoring, benchmark runs, and Claude Code comparison.

### 1. Task Success

Question:

- did the harness complete the task correctly

Signals:

- acceptance criteria satisfied
- required files changed
- expected output produced
- no critical regression introduced

### 2. Change Quality

Question:

- even if the task was completed, was the change correct and clean

Signals:

- changed the right files
- avoided unrelated edits
- patch was understandable
- behavior remained coherent

### 3. Process Quality

Question:

- did the harness behave like a competent operator, not just stumble into a result

Signals:

- inspected before editing
- used appropriate tools
- exposed useful runtime events
- did not hide the real outcome

### 4. Recovery And Context

Question:

- can the harness survive interruption and use prior context productively

Signals:

- resume works
- memory is injected when useful
- memory does not overwrite task results
- a partially completed flow can be continued

### 5. Human Intervention Cost

Question:

- how much operator effort was required to get a good result

Signals:

- number of manual nudges
- number of clarifications
- number of reruns
- amount of manual correction after completion

### 6. Cost And Efficiency

Question:

- how expensive was the run in time and machine effort

Signals:

- duration
- number of tool calls
- loop steps
- retries
- token cost when a real model exists

## Scoring scale

Use a 0 to 5 score per task or per milestone dimension.

- `5` Correct, stable, low-intervention result
- `4` Correct result with minor issues
- `3` Mostly correct result, but intervention or quality problems were significant
- `2` Partial completion
- `1` Failed result with some useful progress
- `0` Complete failure or harmful regression

## Default weighting

### Milestone scoring

Keep milestone scoring simple. Use equal weighting for:

- functionality
- observability
- recovery
- human intervention
- stability

The point is milestone readiness, not leaderboard ranking.

### Benchmark scoring

Use weighted scoring:

- `35%` task success
- `20%` change quality
- `20%` process quality
- `15%` recovery and context
- `10%` cost and efficiency

### Claude Code comparison

Use the same weighting as benchmark scoring so historical trend data and comparison data remain compatible.

## When to move from one layer to the next

### Move from milestone scoring to benchmark runs when:

- at least 3 meaningful milestones are complete
- the harness can repeat the same tasks deterministically enough to compare runs
- manual checkpoints are stable

### Move from benchmark runs to Claude Code comparison when:

- the harness has both inspection and edit flow
- resume behavior is not experimental
- benchmark v1 has been run at least twice
- the harness is in post-model phase

## What not to do

- do not compare against Claude Code after every small local checkpoint
- do not treat pre-model benchmark scores as final agent capability scores
- do not change the benchmark task set casually between runs
- do not score only by final success and ignore recovery or intervention cost
- do not call a run successful if the result is correct but the runtime behavior is untrustworthy

## Recommended cadence

- after every milestone or checkpoint: milestone scorecard
- after every 2 to 4 meaningful capability changes: benchmark run
- after each stable post-model benchmark milestone: optional Claude Code comparison
