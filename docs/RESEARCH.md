# Research boundary

Evaluation systems increasingly use external model judges and distributed calls. Missing score fields, timeouts, parser failures, policy blocks, and exclusions can be uneven across models or experimental arms. Reporting only the mean over successful rows hides that measurement failure.

Relevant evidence and ecosystem context:

- A documented August 2026 re-audit found missing planned rows and JSON judgments without the requested overall score, demonstrating why valid-count coverage must be reported separately.
- `Every Eval Ever` proposes portable evaluation metadata and companion per-sample JSONL files, showing the need for interoperable result artifacts.
- Recent work on auditing automated agent evaluation reports that end-to-end scores can hide grader and execution failures.
- Research on systematic safety-evaluation coverage argues that meta-auditing is necessary alongside benchmark scores.

Sources:

- [The silent zero in LLM-judged evals](https://www.ismscopilot.com/blog/the-silent-zero-when-a-missing-judge-score-becomes-a-measurement)
- [Every Eval Ever schema and sample results](https://github.com/evaleval/every_eval_ever)
- [Auditing Automated Evaluation, Error Propagation, and Runtime Mitigation](https://arxiv.org/abs/2604.16706)
- [Who Tests the Testers? Coverage Audit of LLM Agent Tool Call Safety](https://arxiv.org/abs/2603.18245)

A scoped web and GitHub search in August 2026 found evaluation frameworks, shared schemas, and benchmark-specific audits, but not a dependency-free browser/CLI/Action tool whose sole contract is reconciling planned IDs with result rows and issuing a denominator receipt. This is not proof that no similar tool exists.
