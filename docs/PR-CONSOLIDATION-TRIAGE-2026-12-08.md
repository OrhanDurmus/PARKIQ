# ROTAPARK PR consolidation triage — 2026-12-08

Comparison baseline: `PARKIQ:staging/rotapark-unified` at the time of this report.
Purpose: identify open PRs that must be reconciled before the staging workspace can become a reliable single integration point.
No PR was merged, retargeted, closed, or force-pushed during this triage.

| PR | Topic | Head branch | Ahead of staging | Behind staging | Current disposition |
|---:|---|---|---:|---:|---|
| #388 | Android bundle/debug APK hardening | `staging/android-bundle-guard` | 10 | 6 | Keep draft; rebase/reconcile with current staging, then require current-head CI and APK archive scan |
| #385 | Google Navigation SDK integration | `feature/staging-navigation-sdk-integration-20261122` | 44 | 18 | Keep draft; stacked on #380; review SDK licensing, native runtime, origin isolation and device evidence |
| #384 | Reversed navigation route geometry | `fix/staging-route-direction-20261122` | 6 | 28 | Keep draft; stacked on #378; review against current navigation session implementation |
| #380 | Google Navigation SDK native bridge | `feature/staging-google-navigation-sdk-20261121` | 6 | 18 | Keep draft; parent of #385; isolated SDK probe only until device/runtime acceptance |
| #378 | GPS reroute session isolation | `fix/staging-navigation-session-20261121` | 1 | 28 | Keep draft; rebase and inspect its single index change before considering |
| #349 | GPS arrow jitter | `fix/nav-arrow-gps-jitter-20261118` | 19 | 119 | Stale relative to staging; do not merge directly; compare functional changes with current staging navigation code |
| #347 | Exclude server-only files from Android bundle | `fix/android-release-bundle-guard-20261118` | 10 | 119 | Stale predecessor; compare with #388 and current staging bundle workflow; avoid duplicate integration |
| #345 | Azure TTS upstream guard | `fix/tts-request-guard-20261118` | 1 | 119 | Stale; inspect current `functions/api/tts.js` before cherry-pick; may already be superseded |
| #344 | Mobile navigation cockpit | `fix/mobile-navigation-cockpit-20261118` | 33 | 119 | Stale and broad; do not merge directly; inspect current UI behavior and regression coverage |
| #369 | Earlier parking pin display/startup | `feat/parking-first-load-mobile` | 1 | 101 | Stale; review API and map changes against current parking implementation |

## Important findings

- The open PR list contains many PRs based on old `main` snapshots. A green check on an old PR head does not prove that it applies cleanly or remains correct on the current staging tree.
- Navigation PRs are stacked and must retain dependency order: #378 → #384; #380 → #385.
- Android bundle work has an older candidate (#347) and a newer staging-targeted candidate (#388). Treat #388 as the current candidate; reconcile duplicate changes rather than merging both.
- No PR in this report is approved for Production. The only integration target remains `staging/rotapark-unified`.

## Next controlled steps

1. Rebase or recreate the #388 candidate on the latest staging tree and rerun all checks on that exact head.
2. Reconcile the navigation session/route-direction fixes (#378/#384) separately from the native Google Navigation SDK work (#380/#385).
3. Compare stale PRs (#345/#347/#349/#344/#369) file-by-file with current staging and close or supersede only after confirming the replacement.
4. Keep all migrations, secrets, Cloudflare/Supabase resources and Production deployment settings outside this consolidation workflow.

## Additional verified Android candidate result

PR #388 remains open and draft, with base `staging/rotapark-unified` and head `2d8c2856366b8b49ed42a4de192789bc80ab1560`. Its Android workflow run `47957000151` completed successfully on 2026-12-08:
- Debug APK build: success.
- APK archive inspection for server-only/database assets: success.
- Artifact upload: success.
- Artifact name: `ROTAPARK-Android-debug-APK`.
- Size: 5,451,544 bytes.
- SHA-256: `4c5e5468697bd2d133ef20c362e714981901c9ab3f3bd31f1332ab267cff76b5`.
- Expires: 2026-12-22.
- Actions run: https://github.com/OrhanDurmus/PARKIQ/actions/runs/47957000151

This is CI packaging evidence only; it is not Android physical-device acceptance. Keep PR #388 draft and reconcile its six-commit divergence from the current staging head before merge.
