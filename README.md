# PARKIQ / ROTAPARK

Istanbul parking discovery and navigation application. The application entry point is `index.html`.

## Canonical workspace

- Canonical Git repository: `OrhanDurmus/PARKIQ`
- Integration branch: `staging/rotapark-unified`
- Production branch: `main` — keep unchanged during staging consolidation.
- Related backups, QA tools, and auxiliary projects remain in their own GitHub repositories. They are documented in [repositories/README.md](repositories/README.md), not checked out as Git submodules.
- `docs/REPO-CONSOLIDATION.md` is the repository inventory and consolidation policy.
- `docs/REPO-FILE-RECONCILIATION-2026-12-08.md` records exact MASTER/SHIELD file-level differences.
- `docs/PR-CONSOLIDATION-TRIAGE-2026-12-08.md` records open-PR dependencies and review disposition.

## Clone the application

```bash
git clone --branch staging/rotapark-unified https://github.com/OrhanDurmus/PARKIQ.git
cd PARKIQ
```

The application repository intentionally does not fetch private backup or auxiliary repositories during clone/build. Open those repositories separately from the links in `repositories/README.md` when their contents are needed. Their histories and pinned reference commits remain independent; do not copy entire backups over the application.

## Deployment

Cloudflare Pages production branch: `main`. Output directory: `.`.

Staging consolidation and CI must not deploy to Production, change Cloudflare/Supabase settings, run live database migrations, or alter secrets. Production release requires separate explicit approval.
