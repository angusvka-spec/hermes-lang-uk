# Development / Розробка

This repository distributes a language plugin, not a fork or binary build of Hermes.
The MIT license covers the pack; upstream attributions are preserved in `NOTICE.txt`.

## Structure

- `locales/uk.yaml`: core CLI/gateway UI strings.
- `locales/uk.tui.yaml`: terminal UI strings.
- `locales/uk.desktop.yaml`: flat Desktop message templates.
- `src/desktop.template.js`: conditional/structured Ukrainian labels and SDK registration.
- `desktop/plugin.js`: generated, ready-to-load Desktop companion, committed for direct Git installation.
- `tests/reference/`: public English catalogs and Desktop key paths/types from the pinned upstream commit.
- `scripts/`: reproducible build and key/placeholder validation.
- `install.py`: standard-library-only offline installation into an existing Hermes home.
- `dist/`: ignored release outputs; release ZIP uses an explicit list of public files.

No private Hermes home is needed to build this project. Never copy local install
markers, credentials, personal configuration, conversations, logs or working documents.
There is no telemetry, dependency installation hook or Python plugin entry point.
The Desktop companion only calls `ctx.i18n.registerAppLocale` and requests no capabilities.
The offline installer writes plugin directories and backups only. It does not edit config.

## Build and check

Use Python 3.10+ (CI: 3.13) and Node.js 22+. Node requires no npm packages for unit tests.
The only build dependency is the same YAML parser used by Hermes, pinned to 0.18.16.
Create an isolated Python environment, activate it using your operating system's normal
method, then run:

```sh
python -m pip install -r requirements-dev.txt
python scripts/build.py
python scripts/validate.py
python -m unittest discover -s tests -v
node --test tests/desktop.test.mjs
git diff --exit-code -- desktop/plugin.js
```

`build.py` derives the nested Desktop catalog from the YAML plus the public reference
key paths. This preserves literal dotted keys. It combines the tree with the template
and produces a ZIP with fixed timestamps, fixed permissions and an explicit file list.
`dist/SHA256SUMS.txt` contains the ZIP checksum. Use the same Python/zlib toolchain for
byte-identical archives. Regenerate and commit `desktop/plugin.js` after translation edits.

Core/TUI validation checks all keys and named/positional format arguments.
Desktop unit tests check all 5,597 catalog entries, registration, array/object shapes,
critical navigation, conditional labels and Ukrainian plurals.
Installer tests use synthetic temporary homes, including a path with Ukrainian letters.
They cover update backups, preservation of config/secrets/conversation sentinels,
refusal of an incomplete package and rollback after a simulated write failure.

## Optional checks against upstream Hermes

Check out the public commit from `NOTICE.txt` separately and prepare its official
development Python/Node environments using the upstream guide. Set `HERMES_SOURCE`
to that checkout, then run with Hermes' prepared Python interpreter:

```sh
python tests/hermes_integration.py
node tests/hermes-integration.mjs
```

The Python check creates an isolated home, runs the official plugin validator,
loads this pack through the real plugin manager and verifies all three catalogs.
The Node check uses esbuild from the prepared Hermes checkout to exercise the real
Desktop locale registry with and without backend registration, including formatted labels.
It never connects to a model, a live user gateway or a personal conversation.
These optional integration checks are separate from the small repository CI.

## Release

Update the version in `plugin.yaml`, `package.json`, `coverage.json`, `NOTICE.txt` and
versioned archive examples in both READMEs. Run the checks above, inspect the public
diff and ZIP member list, and scan both the working tree and Git history for secrets.
Publish the versioned ZIP plus `SHA256SUMS.txt` as a GitHub release only after CI passes.
Avoid uploading local test logs or screenshots containing user data.

## Українською

Редагуйте переклади в `locales/` та умовні написи в `src/desktop.template.js`.
Після змін виконайте наведені команди збірки й перевірок. Файл `desktop/plugin.js`
генерується автоматично; його потрібно включати до коміту, щоб установлення з GitHub
працювало без засобів розробника. Архіви потрапляють у `dist/`.
Не переносіть у репозиторій свою папку даних Hermes. Для перевірок використовуйте
лише тимчасові тестові папки. Поточні результати та обмеження — у `VERIFICATION.md`.
