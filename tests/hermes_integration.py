"""Optional test against Hermes itself. Run using its prepared Python environment."""
import os
from pathlib import Path
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
source = os.environ.get("HERMES_SOURCE")
if not source:
    raise SystemExit("Set HERMES_SOURCE to the upstream Hermes checkout")
sys.path.insert(0, str(ROOT))
import install

with tempfile.TemporaryDirectory(prefix="hermes-uk-integration-") as temporary:
    home = Path(temporary)
    (home / "config.yaml").write_text("display:\n  language: uk\nplugins:\n  enabled:\n    - hermes-lang-uk-sms\n", encoding="utf-8")
    os.environ["HERMES_HOME"] = str(home)
    os.environ["HERMES_LANGUAGE"] = "uk"
    os.environ["HERMES_RUNTIME_DIR"] = str(home / "runtime")
    install.install(home)
    sys.path.insert(0, str(Path(source).resolve()))
    from hermes_cli.plugin_validate import validate_plugin_dir
    from hermes_cli.plugins_manifest import parse_manifest_file, manifest_key
    from hermes_cli.plugins import PluginManager
    from agent.i18n import t, surface_catalog
    plugin = home / "plugins" / install.NAME
    report = validate_plugin_dir(plugin)
    assert report.ok, report.failures
    # Hermes' text scanner also scans translated documentation strings about SSH
    # and sudo. Report these cautions; never suppress or bypass its review flow.
    print(f"PASS: official Hermes plugin validator, {len(report.checks)} checks, {len(report.warnings)} warnings")
    for warning in report.warnings:
        print(f"  WARNING: {warning}")
    manifest = parse_manifest_file(plugin / "plugin.yaml", plugin, "user", "")
    assert manifest is not None
    manager = PluginManager()
    manager._load_plugin(manifest)
    loaded = manager._plugins[manifest_key(manifest)]
    assert loaded.enabled and not loaded.error, loaded.error
    assert len(surface_catalog("uk", "core")) == 3515
    assert len(surface_catalog("uk", "tui")) == 1390
    assert len(surface_catalog("uk", "desktop")) == 5498
    assert "Відмовлено" in t("approval.denied") or "Відхилено" in t("approval.denied")
    sample = t("gateway.title.current_no_title", session_id="SAMPLE-123")
    assert "SAMPLE-123" in sample and "{session_id}" not in sample
    print("PASS: actual Hermes plugin loading, all three catalogs, Ukrainian text and named arguments")
