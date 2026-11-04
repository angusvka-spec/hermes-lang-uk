"""Shared build checks; follows Hermes' safe YAML 1.1 policy."""
import json
from pathlib import Path

from ruamel.yaml import YAML

ROOT = Path(__file__).resolve().parents[1]


def load_yaml(path):
    parser = YAML(typ="safe", pure=True)
    parser.version = (1, 1)
    return parser.load(Path(path).read_text(encoding="utf-8"))


def flatten(node, prefix=""):
    if not isinstance(node, dict):
        raise ValueError(f"Expected mapping at {prefix or '<root>'}")
    result = {}
    for key, value in node.items():
        if not isinstance(key, str):
            raise ValueError(f"Non-text key at {prefix}: {key!r}")
        name = f"{prefix}.{key}" if prefix else key
        if isinstance(value, dict):
            nested = flatten(value, name)
            if result.keys() & nested.keys():
                raise ValueError(f"Duplicate flattened key beneath {name}")
            result.update(nested)
        elif isinstance(value, str):
            if name in result:
                raise ValueError(f"Duplicate flattened key: {name}")
            result[name] = value
        else:
            raise ValueError(f"Non-text value at {name}")
    return result


def desktop_reference():
    return json.loads((ROOT / "tests/reference/desktop.json").read_text(encoding="utf-8"))


def desktop_tree():
    reference = desktop_reference()
    tree = {}
    for key, value in flatten(load_yaml(ROOT / "locales/uk.desktop.yaml")).items():
        if key not in reference:
            raise ValueError(f"Unknown Desktop key: {key}")
        node = tree
        parts = reference[key]["path"]
        for part in parts[:-1]:
            node = node.setdefault(part, {})
        node[parts[-1]] = value
    return tree
