# Verification / Перевірка — 0.6.0

Verified on 30 December 2026, Windows, against the official NousResearch Hermes Agent
release v1.1.2, commit `d8778557d325ba4ad5c7da02ec9717c7e7b72e66`.

| Check | Result |
| --- | --- |
| Core catalog | 3,704 keys; no missing/unknown keys or placeholder mismatches |
| TUI catalog | 1,482 keys; no missing/unknown keys or placeholder mismatches |
| Desktop YAML | 7,979 templates; no unknown keys or placeholder mismatches |
| Desktop companion | All 8,032 upstream entries covered with usable types |
| Node unit tests | 6 tests passed |
| Python tests | 5 tests passed: install/update, preservation, refusal, rollback, release ZIP |
| Official Hermes validator | All 16 checks passed; 2 warnings described below |
| Actual Hermes plugin loading | All three catalogs loaded; Ukrainian text and named arguments verified |
| Actual Desktop registry | Passed without backend, backend first and backend last, all 8,032 types and formatting |
| Public content audit | Tracked working files and both previous commits checked for service-specific material and common secret formats; no matches |
| Release payload | Explicit 15-file allowlist; ZIP extracted and installed from a Ukrainian path |

The validator warns about the absence of Python `__init__.py` (normal for a
language-only plugin) and translated help strings mentioning SSH directories and
`sudo`. These are UI catalog strings, not executed commands. No security check
was disabled. The Desktop component only registers locale data through the
public SDK and requests no capabilities. No models, prompts for service reports,
work documents, user configuration, credentials or conversations are included.

The backend integration used the official v1.1.2 source with an isolated synthetic
Hermes home. The Desktop registry check bundled the actual registry, locale catalogs
and shared formatter. Only the field-label/description exports were extracted from
settings constants to avoid importing unrelated UI dependencies. It checked three
backend registration orders. The full graphical application and a live model were
not launched. No private Hermes home was accessed.

CI runs separately on Windows and Linux. The Actions result is the authority for
that run, not this document. macOS has not been tested.

## Межі перевірки

Повнота перекладу підтверджена для ключів офіційного випуску 1.1.2. Нові повідомлення
перекладено, старі короткі й довгі тексти Desktop переглянуто та відредаговано за допомогою ШІ.
Повної вичитки людиною не було; окремі фрази можуть потребувати редактури.
Технічні назви, команди, URL і назви продуктів збережені, де це потрібно.
Мовний пакет перекладає інтерфейс; відповіді моделі, довільні журнали й вивід інструментів
не є його каталогами. Майбутні версії Hermes можуть додати нові ключі.

Перевірено поточні відстежувані файли та обидва попередні коміти: службових шаблонів
СМС, довідок, матеріалів ДКА/ГУНП і збігів із перевіреними форматами секретів не знайдено.
Це цільова перевірка, а не гарантія виявлення будь-якого можливого секрету.
