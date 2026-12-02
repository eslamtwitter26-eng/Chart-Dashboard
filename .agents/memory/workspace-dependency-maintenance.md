---
name: Workspace dependency maintenance
description: Non-obvious package-manager behavior and test-runner resolution in this workspace.
---

Preserve security-policy comments when updating workspace dependencies.

**Why:** Recursive pnpm updates rewrite the workspace YAML and strip its comments, including the rationale for release-age protection and existing security overrides.

**How to apply:** Inspect the YAML diff after updates and restore important policy explanations without weakening the existing settings.

Run TypeScript-backed Node tests from the package that owns the TypeScript loader, and check that the test count is nonzero.

**Why:** The root cannot resolve the scripts package's loader under pnpm's isolated dependency layout. An attempted CLI invocation also exited successfully while discovering no tests.

**How to apply:** Use Node's test runner with the loader from the scripts package working directory, rather than assuming root-level package resolution or trusting exit status alone.
