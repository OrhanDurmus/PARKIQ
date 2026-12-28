# PARKIQ

Istanbul parking discovery web app. Static site entry point: `index.html`.

Deployment: Cloudflare Pages, production branch `main`, output directory `.`.

## İSPARK tariff snapshot (preview)

The cards read verified tariff bands from `data/ispark-tariffs.js`, not the live
occupancy endpoint. The shown date is when the official İBB source was checked,
not a tariff effective date. Occupancy is not imported or inferred.

Refresh the current pilot from the repo root with Node.js 22 or later:

```sh
node scripts/collect-ispark-tariffs.mjs 2338 1104 2468 3479 1455 2918 1447 1655 1452 2335 1859 1466 3019 1929 2037 2036
```

Review skipped facilities and the generated diff before committing, then run
`node --test tests/ispark-tariffs.test.mjs`. A failed upstream HTTP request
or a run with no verified tariffs leaves the previous snapshot intact.
