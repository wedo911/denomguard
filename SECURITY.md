# Security policy

Security fixes are applied to the latest `v0` release. Report vulnerabilities through GitHub's private **Report a vulnerability** flow. Use synthetic inputs in reports.

The browser build processes JSONL in memory and has no backend, dependencies, analytics, cookies, storage, or network access. A strict Content Security Policy blocks outbound connections. Evaluation files can contain sensitive prompts or outputs; use an offline reviewed copy when the device or hosted page is not trusted.
