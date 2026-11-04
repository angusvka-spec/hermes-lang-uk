# Verification / Перевірка — 0.4.0

Baseline: upstream Hermes release 0.22.6, commit
`f0d94882e89ab8d4098b5bb2f166adfb9ee0a0ab`. Local verification: 5 November 2026, Windows.

| Check | Result |
| --- | --- |
| Core catalog | 3,515 keys; no missing/unknown keys or placeholder mismatches |
| TUI catalog | 1,390 keys; no missing/unknown keys or placeholder mismatches |
| Desktop YAML | 5,498 text templates; no unknown keys or placeholder mismatches |
| Desktop companion | All 5,521 upstream entries have usable types; real registry restores function templates |
| Node unit tests | 5 tests passed |
| Offline installer | 4 tests passed: install/update, data preservation, refusals, rollback |
| Released ZIP | Extracted and installed successfully from a Ukrainian path; config preserved; required instructions present |
| Official Hermes plugin validation | 16 checks passed; 2 warnings explained below |
| Real Hermes plugin loading | Core, TUI, Desktop catalogs loaded; Ukrainian text and named arguments verified |
| Real Desktop registry | Passed without backend, backend first, backend last; navigation, types and positional formatting checked |
| Secret scan | Gitleaks 8.30.1: no leaks found in the prepared repository |

The official validator warns that there is no Python `__init__.py` to probe (normal
for a manifest-only language pack), and its text scanner flags translated UI help
about SSH directories and `sudo`. These are catalog strings. The companion has no
imports, shell execution or filesystem/network API calls; it registers locale data.
Security scanning has not been disabled or bypassed.

GitHub Actions checks Windows and Linux separately. Consult the Actions tab for the
actual run status; this document does not replace the CI result.
The published ZIP contains only the explicit public payload from `scripts/build.py`.
The Git repository begins with a clean history rather than a copy of a personal Hermes home.

Limitations: no full human editorial review of every generated translation; no macOS
runtime test; no guarantee that newly added keys in future Hermes versions are covered.
Integration checks exercise the actual backend and Desktop registry without opening
the full graphical application or using a live model. The installer leaves language
selection and plugin enablement to Hermes. The source pack needs no build at install time.

## Українською

Перевірено повноту каталогів, параметри повідомлень, реєстрацію мови у справжньому
механізмі Desktop, завантаження плагіна Hermes, установлення та відновлення після збою.
Для тестів використано ізольовані папки із синтетичними даними. Gitleaks не знайшов
секретів у підготовленому репозиторії. Приватні конфігурації, розмови й документи
до публічного пакета не включені.

Два попередження Hermes пояснені вище: відсутність виконуваного Python-модуля та
згадки SSH/`sudo` в текстах довідки. Обмеження: переклад не пройшов повної ручної
вичитки, macOS не перевірено, нові версії Hermes можуть додати неперекладені написи.
Повне графічне вікно в цих тестах не запускалося. Мову та ввімкнення плагіна потрібно
вибрати в Hermes після встановлення.
