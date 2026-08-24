# Contributing

Changes must preserve the central invariant: no invalid, duplicate, missing, excluded, errored, or unscored expected row may silently disappear from the planned denominator.

Use synthetic fixtures. Add positive and failure-path tests, then run `npm test`, `npm run check`, and `npm run audit:deps`. Keep the browser local-only.

Contributions are licensed under MIT.
