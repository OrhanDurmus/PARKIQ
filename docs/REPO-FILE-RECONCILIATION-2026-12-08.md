# ROTAPARK cross-repository file reconciliation

Generated: 2026-12-08
PARKIQ staging head: ea7ccb2ebfebdc57c6d3456976d17584977044cc
PARKIQ staging tree: 5640e66dd320cf9abab9e38b6bb5236e1b675c47
MASTER backup commit: e447980810a7b25971fa6aa5b1ea3e2a59a3ada0
SHIELD backup commit: 64a2b5531d55b5ea8dec35d41d828d5830ab285c

Comparison is path + Git blob SHA only. A changed blob is not automatically a better or newer implementation. No file was copied or merged by this report.

## MASTER backup
- Backup-only files: 88
- Shared paths with different blob hashes: 43
- Staging files absent from backup: 6

### Backup-only files
- `.github/workflows/android-master-checks.yml`
- `.github/workflows/mapbox-compile-probe.yml`
- `.github/workflows/mapbox-runtime-probe.yml`
- `.github/workflows/private-staging-artifact-handoff.yml`
- `.github/workflows/private-staging-device-candidate.yml`
- `.github/workflows/private-staging-live-check.yml`
- `ROTAPARK_AUDIT_COVERAGE.md`
- `ROTAPARK_DEVICE_ACCEPTANCE.md`
- `ROTAPARK_FINDINGS_REGISTER.md`
- `ROTAPARK_MAPBOX_REPORT.md`
- `ROTAPARK_MASTER_AUDIT.md`
- `ROTAPARK_MASTER_CHECKLIST.md`
- `ROTAPARK_PERFORMANCE_REPORT.md`
- `ROTAPARK_RELEASE_READINESS.md`
- `ROTAPARK_REMAINING_TASKS.md`
- `ROTAPARK_REPAIR_REPORT.md`
- `ROTAPARK_SECURITY_REPORT.md`
- `ROTAPARK_TEST_RESULTS.md`
- `docs/Collect-RotaparkAndroid.ps1`
- `docs/ROTAPARK_ESB_BASVURU.md`
- `docs/ROTAPARK_STAGING_ACTIVATION_SECURITY.md`
- `docs/ROTAPARK_STAGING_LIMITED_RELEASE.md`
- `docs/ROTAPARK_STAGING_PUSH_ISOLATION.md`
- `docs/ROTAPARK_STAGING_RELEASE_PACKAGE.md`
- `docs/parking-webview-capture.js`
- `docs/tablet-parking-navigation-repro.mjs`
- `functions/_lib/cloudflare-access.mjs`
- `functions/admin/api/_middleware.js`
- `functions/api/_middleware.js`
- `functions/api/admin/_middleware.js`
- `functions/api/parking-forecast.js`
- `functions/api/support-renew.js`
- `functions/lib/nearby-push-isolation.js`
- `migrations/community-rate-limit.sql`
- `migrations/nearby-push-owner-upgrade.sql`
- `migrations/tts-quota-monthly.sql`
- `migrations/tts-quota.sql`
- `scripts/account-deletion-executor.mjs`
- `scripts/android-native/RotaparkAuth.java`
- `scripts/android-native/RotaparkSpeech.java`
- `scripts/check-android-master.sh`
- `scripts/mapbox-probe/compile.init.gradle`
- `scripts/mapbox-probe/java/tr/com/rotapark/app/MapboxSdkCompileProbe.java`
- `scripts/mapbox-probe/park-iq/export.cjs`
- `scripts/mapbox-probe/park-iq/mapbox-ndk27-compile.yml`
- `scripts/mapbox-probe/park-iq/park-iq-android.cjs`
- `scripts/mapbox-probe/runtime/AndroidManifest.xml`
- `scripts/mapbox-probe/runtime/debug/tr/com/rotapark/app/DeviceDriveMetrics.java`
- `scripts/mapbox-probe/runtime/debug/tr/com/rotapark/app/MapboxDrivePresentation.java`
- `scripts/mapbox-probe/runtime/debug/tr/com/rotapark/app/MapboxRuntimeActivity.java`
- `scripts/mapbox-probe/runtime/debug/tr/com/rotapark/app/RotaparkNativeDrive.java`
- `scripts/mapbox-probe/runtime/debug/tr/com/rotapark/app/RotaparkVectorStyle.java`
- `scripts/mapbox-probe/runtime/prepare-private-staging.py`
- `scripts/mapbox-probe/runtime/run-emulator.sh`
- `scripts/mapbox-probe/runtime/test/tr/com/rotapark/app/MapboxRuntimeTest.java`
- `scripts/prepare-android.cjs`
- `scripts/staging-diagnostics/WebViewLiveTest.java`
- `scripts/staging-diagnostics/check.mjs`
- `scripts/staging-diagnostics/run-device-candidate.sh`
- `scripts/sync-android.cjs`
- `scripts/verify-android-apk.py`
- `src/android-mobile.js`
- `src/parking-advice.js`
- `src/parking-storage.js`
- `supabase/account-deletion/20261125170000_account_deletion_requests.sql`
- `supabase/account-deletion/review-pending.sql`
- `supabase/migrations/20261126001214_guard_legacy_staff_roles.sql`
- `supabase/migrations/20261126053554_serialize_delegated_staff_writes.sql`
- `tests/account-deletion-assertions.sql`
- `tests/account-deletion-review.mjs`
- `tests/account-deletion-security.sql`
- `tests/android-local-startup.test.mjs`
- `tests/atomic-records.test.mjs`
- `tests/cloudflare-access.test.mjs`
- `tests/deletion-executor.test.mjs`
- `tests/ev-voice-lifecycle.test.mjs`
- `tests/final-parking-flows.test.mjs`
- `tests/fixtures/cloudflare-access.mjs`
- `tests/map-render-smoke.mjs`
- `tests/mapbox-compile-probe.test.mjs`
- `tests/miniflare-d1-smoke.mjs`
- `tests/navigation-account-lifecycle.test.mjs`
- `tests/nearby-push-isolation.test.mjs`
- `tests/staff-roles-ban-assertions.sql`
- `tests/staff-write-race.mjs`
- `tests/staging-auth-hardening.test.mjs`
- `tests/support-token-lifetime.test.mjs`
- `themes/android-header.css`

### Changed shared files
- `.github/workflows/android-build.yml`
- `.github/workflows/android-debug.yml`
- `.github/workflows/rotapark-android-apk.yml`
- `account/index.html`
- `capacitor.config.json`
- `data/izelman-tariffs.json`
- `data/parking-turkiye.json`
- `data/parking.json`
- `docs/mobile-build.md`
- `ev-charging.js`
- `functions/_lib/staff-permissions.mjs`
- `functions/api/admin/applications.js`
- `functions/api/admin/issue-access.js`
- `functions/api/blocked-support.js`
- `functions/api/business-occupancy.js`
- `functions/api/business-parking.js`
- `functions/api/business.js`
- `functions/api/community-parking.js`
- `functions/api/contact-support.js`
- `functions/api/nearby-push.js`
- `functions/api/push-subscription.js`
- `functions/api/support-status.js`
- `functions/api/tts.js`
- `functions/api/walking-route.js`
- `functions/lib/web-push.js`
- `index.html`
- `manifest.webmanifest`
- `migrations/nearby_push.sql`
- `nav-b-design.js`
- `navigation-voice.js`
- `notifications/index.html`
- `package-lock.json`
- `package.json`
- `scripts/prepare-mobile.cjs`
- `src/nearby-push-controls.js`
- `sw.js`
- `tests/app-smoke.test.mjs`
- `tests/business-parking.test.mjs`
- `tests/community-parking.test.mjs`
- `tests/nearby-push.test.mjs`
- `version.json`
- `workers/nearby-push-worker.js`
- `yonetim.html`

### Staging files absent from backup
- `.gitmodules`
- `docs/PR-TRIAGE-2026-12-08.md`
- `docs/REPO-CONSOLIDATION.md`
- `repositories/README.md`
- `rotapark-icon-maskable-192.png`
- `rotapark-icon-maskable-512.png`

## SHIELD backup
- Backup-only files: 20
- Shared paths with different blob hashes: 41
- Staging files absent from backup: 7

### Backup-only files
- `docs/staging-shield-audit.md`
- `docs/staging-shield-runbook.md`
- `functions/_lib/admin-authorization.mjs`
- `functions/_lib/appeal-tickets.mjs`
- `functions/_lib/shield.mjs`
- `functions/_lib/supabase-session.mjs`
- `functions/api/shield.js`
- `migrations/staging-shield.sql`
- `staff/admin-session.mjs`
- `staff/shield/index.html`
- `staff/shield/shield.css`
- `staff/shield/shield.mjs`
- `supabase/migrations/20261124120000_rotapark_shield.sql`
- `supabase/migrations/20261124130000_rotapark_admin_aal2.sql`
- `supabase/verification/staging-shield.sql`
- `tests/fixtures/supabase-session.mjs`
- `tests/shield-security-hardening.test.mjs`
- `tests/staging-shield.test.mjs`
- `tests/tts-ssml.test.mjs`
- `tests/verify-admin-aal2.mjs`

### Changed shared files
- `CLOUDFLARE_D1_SETUP.md`
- `account/index.html`
- `admin/index.html`
- `admin/members/index.html`
- `admin/roles/index.html`
- `data/izelman-tariffs.json`
- `data/parking-turkiye.json`
- `data/parking.json`
- `functions/_lib/staff-permissions.mjs`
- `functions/admin/api/blocked-support.js`
- `functions/admin/api/contact-support.js`
- `functions/admin/api/flash-message.js`
- `functions/admin/api/reports.js`
- `functions/admin/api/users.js`
- `functions/api/admin/applications.js`
- `functions/api/admin/issue-access.js`
- `functions/api/admin/parking-accuracy-reports.js`
- `functions/api/blocked-support.js`
- `functions/api/community-parking.js`
- `functions/api/member-access.js`
- `functions/api/nearby-push.js`
- `functions/api/otp-preflight.js`
- `functions/api/tts.js`
- `functions/api/walking-route.js`
- `index.html`
- `manifest.webmanifest`
- `parking-report-admin.html`
- `staff/capabilities/index.html`
- `staff/index.html`
- `staff/parking-reports/index.html`
- `staff/permissions/index.html`
- `staff/tasks/tasks.mjs`
- `sw.js`
- `tests/staff-capability.test.mjs`
- `tests/staff-parking-reports.test.mjs`
- `tests/staff-permissions-gate.test.mjs`
- `tests/staff-tasks.test.mjs`
- `tests/staging-member-unblock-ui.test.mjs`
- `version.json`
- `workers/nearby-push-worker.js`
- `yonetim.html`

### Staging files absent from backup
- `.gitmodules`
- `docs/PR-TRIAGE-2026-12-08.md`
- `docs/REPO-CONSOLIDATION.md`
- `package-lock.json`
- `repositories/README.md`
- `rotapark-icon-maskable-192.png`
- `rotapark-icon-maskable-512.png`

## Reconciliation rules
- Keep both backups and their pinned submodule commits unchanged.
- Review migrations and environment-bound configuration separately; never run them against Production.
- Import only source files whose purpose, dependencies, current staging compatibility, and tests are understood.
- Resolve duplicate implementations by inspecting complete file content and commit ancestry, not timestamps or branch names.
- Preserve unique test and documentation evidence in a clearly labelled archive if it is not part of the shipped runtime.