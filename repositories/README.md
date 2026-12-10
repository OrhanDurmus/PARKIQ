# ROTAPARK related repositories

The repositories below are kept independent from the canonical PARKIQ application. They are deliberately **not Git submodules**: private backup and auxiliary repositories must not be fetched by Cloudflare Pages when it clones the application.

Open or clone a repository separately when its contents are needed. No repository was made public or modified as part of this separation.

| Repository | Purpose / handling |
|---|---|
| [ROTAPARK-MASTER-BACKUP](https://github.com/OrhanDurmus/ROTAPARK-MASTER-BACKUP) | Historical full-source backup and additional audit, Android, Mapbox, migration, and test material. Review file-by-file; do not overlay the root application. |
| [ROTAPARK-SHIELD-BACKUP](https://github.com/OrhanDurmus/ROTAPARK-SHIELD-BACKUP) | SHIELD security feature source, authorization/session helpers, tests, and SQL. Migrations remain staging-only until separately reviewed. |
| [ROTAPARK-ANDROID-RECOVERY-BACKUP](https://github.com/OrhanDurmus/ROTAPARK-ANDROID-RECOVERY-BACKUP) | Immutable Android recovery bundle, source ZIP, README, and SHA256 manifest. Verify checksums before extraction. |
| [rotapark-fcm-test-source](https://github.com/OrhanDurmus/rotapark-fcm-test-source) | Isolated FCM test source and test tooling. |
| [rotapark-fcm-test-apk](https://github.com/OrhanDurmus/rotapark-fcm-test-apk) | Binary FCM test APK artifact. Keep out of the production app source tree. |
| [rotapark-social](https://github.com/OrhanDurmus/rotapark-social) | Separate social web project and deployment target. |
| [rotapark-tanitim](https://github.com/OrhanDurmus/rotapark-tanitim) | Separate promotional web project and deployment target. |
| [ROTAPARK-AUTO-QA](https://github.com/OrhanDurmus/ROTAPARK-AUTO-QA) | Auxiliary automated QA tooling. |
| [ROTAPARK-JARVIS](https://github.com/OrhanDurmus/ROTAPARK-JARVIS) | Auxiliary automation/helper project. |
| [ROTAPARK-ISPARK-API-LAB](https://github.com/OrhanDurmus/ROTAPARK-ISPARK-API-LAB) | Isolated İSPARK API research/lab project. |

## Boundaries

- PARKIQ root is the canonical application and Cloudflare Pages build root.
- Auxiliary web projects keep their own build/deploy roots; their presence in this index does not authorize deploying them with PARKIQ.
- Backups and recovery artifacts remain read-only source material until a file-level reconciliation explicitly promotes selected content.
- Never copy backup migrations into Production or run them against a live database as part of consolidation.
- Do not commit credentials, local environment files, APK artifacts, or generated build output into the application root.
- Keep `main` and Production unchanged during staging consolidation. Release requires separate explicit approval.
