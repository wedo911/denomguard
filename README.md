# DenomGuard

DenomGuard audits AI evaluation results against the **full planned case set**. It makes missing judgments, tool errors, exclusions, duplicate IDs, malformed scores, and unexpected rows visible before someone publishes a deceptively clean average.

Use the [local-only browser app](https://wedo911.github.io/denomguard/), CLI, JavaScript library, or GitHub Action.

## Why

An average of `1.00` can mean “all 100 cases scored perfectly” or “3 easy cases scored perfectly while 97 failed to produce a score.” DenomGuard always places the scored mean beside:

- scored count and full expected count;
- full-set coverage percentage;
- missing, errored, excluded, and unscored counts;
- exact SHA-256 fingerprints of both input files.

It never silently converts missing scores to zero and never silently removes them from the planned denominator.

## Input

Expected cases (`expected.jsonl`):

```jsonl
{"id":"case-001"}
{"id":"case-002"}
{"id":"case-003"}
```

Results (`results.jsonl`):

```jsonl
{"id":"case-001","score":1}
{"id":"case-002","status":"error","error":"judge timeout"}
{"id":"case-003","status":"excluded","reason":"invalid fixture"}
```

Supported non-scored statuses are `error`, `excluded`, and `unscored`. Scored rows use a finite numeric score in the configured range. Exclusions require a reason.

## CLI

```bash
npx denomguard expected.jsonl results.jsonl
```

Custom schemas and ranges:

```bash
npx denomguard cases.jsonl grades.jsonl \
  --id-field case_id --score-field grade --min 1 --max 5 \
  --format json --output coverage-receipt.json
```

Formats: `text`, `json`, and `github`. Exit codes are `0` for complete coverage, `1` for incomplete or structurally unsafe coverage, and `2` for input/operational errors. `--no-fail` supports advisory rollout. Output files are never overwritten.

## GitHub Action

```yaml
- uses: wedo911/denomguard@v0
  with:
    expected: eval/expected.jsonl
    results: eval/results.jsonl
```

The action adds annotations to the exact source file and line.

## Boundary

DenomGuard verifies accounting, not correctness. It cannot prove that cases, graders, labels, scores, or evaluation methods are valid. Read [the method](docs/METHOD.md) and [research boundary](docs/RESEARCH.md).

## Development

Node.js 20+; no runtime dependencies.

```bash
npm test
npm run check
npm run audit:deps
```

MIT licensed. See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).
