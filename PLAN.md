# NightWatch Bounty — Plan

An unattended agent that watches a small list of public bug bounty pages, detects
changes in reward/scope/status text, logs them, and writes a morning summary.

## Scope

- Public pages only: no login, no secrets, no private data.
- Beginner friendly, small, and self-contained alongside the existing Omega files.

## Components (planned files)

- `nightwatch/targets.ts` — the small list of public bounty page URLs to watch.
- `nightwatch/detect.ts` — pure change-detection: extract reward/scope/status text
  from page content and diff against the last snapshot. Tested in isolation.
- `nightwatch/store.ts` — read/write the last-seen snapshot (local JSON state).
- `nightwatch/logger.ts` — append timestamped entries to `logs/nightwatch.log`.
- `nightwatch/summary.ts` — render the morning summary to `summary.md`.
- `nightwatch/fetch.ts` — fetch a page with graceful network-error handling.
- `nightwatch/watch.ts` — entry point: loop on an interval, keep running on errors.
- `nightwatch/detect.test.ts` — change-detection tests using sample text.

## Behavior

- Default check interval: 60 minutes.
- Test mode: 1 minute interval (via flag/env), for demos.
- Each cycle: fetch each target, extract fields, compare to stored snapshot,
  log any change with a timestamp, update the snapshot, refresh `summary.md`.
- Network or parse errors are caught per-target, logged, and do not stop the loop.
- Outputs: `logs/nightwatch.log` (timestamped entries) and `summary.md`.

## Quality (SonarQube basics)

- No hardcoded secrets; only public URLs.
- Clear names, small focused functions, no unused code.
- Explicit error handling around every network and file operation.

## Integration with existing Omega project

- Add a self-contained `nightwatch/` folder; do not delete existing Omega files.
- Add `test` and run scripts to `package.json` (the only existing file changed).
- Add a README section covering setup, run commands, architecture, and demo steps.

## Verification (after build)

- Run the change-detection tests.
- Run a short test-mode watch (1 minute interval) and confirm log + summary output.
- Report exactly what passed and what failed.
