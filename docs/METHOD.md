# Method and report contract

Reports use schema `denomguard.report.v1`.

1. Parse every non-empty line in both JSONL files as an object.
2. Count every expected row in the planned denominator, including malformed or duplicate-ID rows. Structural defects cannot shrink the denominator.
3. Match string or number IDs with type preserved: numeric `1` is not string `"1"`.
4. Require at most one expected row and one result row per ID.
5. Classify matched rows as scored, errored, excluded, or unscored. Scores must be finite numbers inside the configured range. Exclusions need a non-empty reason.
6. Report result IDs outside the expected set as extras.
7. Compute `scoredMean` from valid scores only and publish `scoredMeanDenominator` beside it.
8. Compute coverage as `valid scored cases / every expected row`.
9. Fingerprint the exact UTF-8 input strings with SHA-256.

`complete` means every expected row has a unique valid ID, exactly one matching in-range numeric score exists, and no extra or structural issue was found. It says nothing about score correctness.

The creation timestamp is informational and not a trusted timestamp. Input hashes establish equality only when the original files remain available.
