"""Validate complete catalogs and named/positional placeholders against pinned upstream."""
import json
import re

from catalogs import ROOT, desktop_reference, flatten, load_yaml


def placeholders(text):
    # Brace expressions inside shell/JSON examples are not format arguments.
    return set(re.findall(r"(?<!\{)\{([A-Za-z_]\w*|\d+)(?:![rsa])?(?::[^{}]*)?\}(?!\})", text))


def validate():
    references = {
        "core": flatten(load_yaml(ROOT / "tests/reference/en.yaml")),
        "tui": json.loads((ROOT / "tests/reference/tui.json").read_text(encoding="utf-8")),
        "desktop": {key: item["text"] for key, item in desktop_reference().items() if item["text"] is not None},
    }
    files = {"core": "uk.yaml", "tui": "uk.tui.yaml", "desktop": "uk.desktop.yaml"}
    errors = []
    coverage = {}
    for surface, filename in files.items():
        actual = flatten(load_yaml(ROOT / "locales" / filename))
        reference = references[surface]
        # Structured Desktop entries are supplied by the JS companion, checked by Node.
        missing = sorted(set(reference) - set(actual)) if surface != "desktop" else []
        unknown = sorted(set(actual) - set(reference))
        if missing or unknown:
            errors.append(f"{surface}: missing={missing}, unknown={unknown}")
        for key in actual.keys() & reference.keys():
            if placeholders(actual[key]) != placeholders(reference[key]):
                errors.append(f"{surface}: placeholder mismatch at {key}")
        coverage[surface] = {"yaml_keys": len(actual), "missing": missing, "unknown": unknown}
    manifest = load_yaml(ROOT / "plugin.yaml")
    if manifest.get("name") != "hermes-lang-uk-sms" or manifest.get("provides_locales") != [{"id": "uk", "endonym": "Українська", "rtl": False}]:
        errors.append("Invalid language-pack manifest")
    print(json.dumps({"coverage": coverage, "errors": errors}, ensure_ascii=True, indent=2))
    if errors:
        raise SystemExit(1)
    return coverage


if __name__ == "__main__":
    validate()
