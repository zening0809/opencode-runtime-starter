# Claude Code Comparison Template

Use this template only after the harness is stable enough for same-task comparison.

Hard gate:

- do not use this template in pre-model phase
- only use it after a real model adapter is active

Suggested filename:

- `docs/evals/results/YYYY-MM-DD-claude-comparison.md`

---

# Claude Code Comparison: <run name>

## Scope

- benchmark version:
- harness version:
- Claude Code version / environment:
- repo or sandbox used:
- evaluator:
- date:

## Comparison rules

- same task text where possible
- same or comparable workspace state
- note any model or environment mismatch explicitly
- do not compare tasks the local harness cannot meaningfully attempt yet

## Weighting

- `35%` task success
- `20%` change quality
- `20%` process quality
- `15%` recovery and context
- `10%` cost and efficiency

## Summary verdict

- overall winner:
- confidence:
- key reason:

## Per-task comparison

### Task: <task id and name>

- task text:

#### Local harness

- success:
- score_0_5:
- duration_ms:
- tool_calls:
- manual_interventions:
- notes:

#### Claude Code

- success:
- score_0_5:
- duration_ms:
- tool_calls:
- manual_interventions:
- notes:

#### Verdict

- winner:
- reason:

## Aggregated scores

### Local harness

- task success:
- change quality:
- process quality:
- recovery and context:
- cost and efficiency:
- weighted total:

### Claude Code

- task success:
- change quality:
- process quality:
- recovery and context:
- cost and efficiency:
- weighted total:

## Gap analysis

### Where the local harness is behind

- item 1
- item 2

### Where the local harness is ahead

- item 1
- item 2

### Suspected root causes of the gap

- runtime design
- tool surface
- prompt / parser limits
- missing recovery behavior
- UI / observability limitations
- model capability mismatch

## Next actions

- action 1
- action 2
- action 3
