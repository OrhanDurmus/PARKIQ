# ROTAPARK consolidated workspace

This directory is the single entry point for ROTAPARK-related repositories. The canonical application remains the root of OrhanDurmus/PARKIQ; auxiliary projects and backups are pinned as Git submodules so their independent histories, branch names, and release boundaries are preserved.

## Checkout

    git clone --branch staging/rotapark-unified --recurse-submodules https://github.com/OrhanDurmus/PARKIQ.git
    cd PARKIQ
    git submodule status

If you already cloned the repository without submodules:

    git submodule update --init --recursive

Submodules are pinned to exact commit SHAs in the parent Git tree. The branch values in .gitmodules are update hints only; a normal clone checks out the pinned commits, not an unreviewed latest branch tip.

## Repository map

| Submodule path | Source repository | Purpose / handling |
|---|---|---|
| repositories/ROTAPARK-MASTER-BACKUP | [ROTAPARK-MASTER-BACKUP](https://github.com/OrhanDurmus/ROTAPARK-MASTER-BACKUP) | Historical full-source backup and additional audit, Android, Mapbox, migration, and test material. Review file-by-file; do not overlay the root application. |
| repositories/ROTAPARK-SHIELD-BACKUP | [ROTAPARK-SHIELD-BACKUP](https://github.com/OrhanDurmus/ROTAPARK-SHIELD-BACKUP) | SHIELD security feature source, authorization/session helpers, tests, and SQL. Migrations remain staging-only until separately reviewed. |
| repositories/ROTAPARK-ANDROID-RECOVERY-BACKUP | [ROTAPARK-ANDROID-RECOVERY-BACKUP](https://github.com/OrhanDurmus/ROTAPARK-ANDROID-RECOVERY-BACKUP) | Immutable Android recovery bundle, source ZIP, README, and SHA256 manifest. Verify checksums before extraction. |
| repositories/rotapark-fcm-test-source | [rotapark-fcm-test-source](https://github.com/OrhanDurmus/rotapark-fcm-test-source) | Isolated FCM test source and test tooling. |
| repositories/rotapark-fcm-test-apk | [rotapark-fcm-test-apk](https://github.com/OrhanDurmus/rotapark-fcm-test-apk) | Binary FCM test APK artifact. Keep out of the production app source tree. |
| repositories/rotapark-social | [rotapark-social](https://github.com/OrhanDurmus/rotapark-social) | Separate social web project and deployment target. |
| repositories/rotapark-tanitim | [rotapark-tanitim](https://github.com/OrhanDurmus/rotapark-tanitim) | Separate promotional web project and deployment target. |
| repositories/ROTAPARK-AUTO-QA | [ROTAPARK-AUTO-QA](https://github.com/OrhanDurmus/ROTAPARK-AUTO-QA) | Auxiliary automated QA tooling. |
| repositories/ROTAPARK-JARVIS | [ROTAPARK-JARVIS](https://github.com/OrhanDurmus/ROTAPARK-JARVIS) | Auxiliary automation/helper project. |
| repositories/ROTAPARK-ISPARK-API-LAB | [ROTAPARK-ISPARK-API-LAB](https://github.com/OrhanDurmus/ROTAPARK-ISPARK-API-LAB) | Isolated İSPARK API research/lab project. |

## Boundaries

- The root of this repository is the canonical PARKIQ application.
- Auxiliary web projects keep their own build/deploy roots; submodule presence does not authorize deploying them with PARKIQ.
- Backups and recovery artifacts remain read-only source material until a file-level reconciliation explicitly promotes selected content.
- Never copy backup migrations into Production or run them against a live database as part of consolidation.
- Do not commit credentials, local environment files, APK artifacts, or generated build output into the application root.
- Keep main and Production unchanged during staging consolidation. Release requires a separate explicit approval.

## Current state

All ten satellite repositories are represented by pinned submodule gitlinks on staging/rotapark-unified. Their source repositories and branches are unchanged. This provides a single GitHub entry point without flattening unrelated projects into one deployable application or losing their commit histories.