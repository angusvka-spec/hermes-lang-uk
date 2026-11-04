# Hermes Ukrainian language pack

Scope: Ukrainian UI catalogs and the Desktop locale registration companion only.
Do not copy Hermes homes, credentials, logs, conversations or local install markers.

Source: `locales/` and `src/desktop.template.js`. Generated: `desktop/plugin.js`.
Reference catalogs in `tests/reference/` come from the upstream commit in `NOTICE.txt`.

Build: `python scripts/build.py`. Checks: `python scripts/validate.py`,
`python -m unittest discover -s tests`, `node --test tests/desktop.test.mjs`.
See `docs/DEVELOPMENT.md` for upstream integration checks and release steps.
