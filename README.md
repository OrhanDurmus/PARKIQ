# PARKIQ / ROTAPARK

Istanbul parking discovery and navigation application. The application entry point is `index.html`.

## Canonical workspace

- Canonical Git repository: `OrhanDurmus/PARKIQ`
- Integration branch: `staging/rotapark-unified`
- Production branch: `main` — keep unchanged during staging consolidation.
- The `repositories/` directory contains pinned Git submodules for the related ROTAPARK source, backup, QA, FCM, and auxiliary repositories.
- `docs/REPO-CONSOLIDATION.md` is the repository inventory and consolidation policy.
- `docs/REPO-FILE-RECONCILIATION-2026-12-08.md` records exact MASTER/SHIELD file-level differences.
- `docs/PR-CONSOLIDATION-TRIAGE-2026-12-08.md` records open-PR dependencies and review disposition.

### Clone the complete workspace

```bash
git clone --branch staging/rotapark-unified --recurse-submodules https://github.com/OrhanDurmus/PARKIQ.git
cd PARKIQ
git submodule status
```

The backup and auxiliary repositories remain independent Git histories. Do not copy an entire backup over the application root; review and selectively integrate code into the staging branch.

## Repository roles

| Path | Role |
|---|---|
| `repositories/ROTAPARK-MASTER-BACKUP` | Historical full-source backup |
| `repositories/ROTAPARK-SHIELD-BACKUP` | Security hardening source and evidence |
| `repositories/ROTAPARK-ANDROID-RECOVERY-BACKUP` | Android recovery bundle and checksums |
| `repositories/rotapark-fcm-test-source` | FCM test source |
| `repositories/rotapark-fcm-test-apk` | FCM test APK artifacts |
| `repositories/ROTAPARK-AUTO-QA` | Automated QA tooling |
| `repositories/ROTAPARK-JARVIS` | Automation/helper project |
| `repositories/ROTAPARK-ISPARK-API-LAB` | İSPARK API research lab |
| `repositories/rotapark-social` | Separate social site |
| `repositories/rotapark-tanitim` | Separate promotional site |

## Deployment

Cloudflare Pages production branch: `main`. Output directory: `.`.

Staging consolidation and CI must not deploy to Production, change Cloudflare/Supabase settings, run live database migrations, or alter secrets. Production release requires separate explicit approval.
