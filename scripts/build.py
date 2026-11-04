"""Build the ready-to-load Desktop companion and deterministic release ZIP."""
import hashlib
import json
import zipfile

from catalogs import ROOT, desktop_tree, load_yaml

PAYLOAD = (
    "plugin.yaml", "LICENSE", "NOTICE.txt", "README.md", "README.uk.md",
    "INSTALL.cmd", "install.py", "locales/uk.yaml", "locales/uk.tui.yaml",
    "locales/uk.desktop.yaml", "desktop/plugin.js", "coverage.json",
    "docs/VERIFICATION.md", "docs/DEVELOPMENT.md", "Angus_Hermes_Українізація.md",
)


def build():
    template = (ROOT / "src/desktop.template.js").read_text(encoding="utf-8")
    token = "/*__STATIC_CATALOG__*/"
    if template.count(token) != 1:
        raise ValueError("Expected exactly one catalog placeholder")
    source = template.replace(token, json.dumps(desktop_tree(), ensure_ascii=False, indent=2))
    (ROOT / "desktop/plugin.js").write_text(source, encoding="utf-8", newline="\n")
    version = load_yaml(ROOT / "plugin.yaml")["version"]
    name = f"hermes-lang-uk-sms-{version}"
    output = ROOT / "dist"
    output.mkdir(exist_ok=True)
    archive = output / f"{name}.zip"
    with zipfile.ZipFile(archive, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as bundle:
        for relative in PAYLOAD:
            data = (ROOT / relative).read_bytes().replace(b"\r\n", b"\n")
            if relative.endswith(".cmd"):
                data = data.replace(b"\n", b"\r\n")
            info = zipfile.ZipInfo(f"{name}/{relative}", date_time=(2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            bundle.writestr(info, data, compresslevel=9)
    digest = hashlib.sha256(archive.read_bytes()).hexdigest()
    (output / "SHA256SUMS.txt").write_text(f"{digest}  {archive.name}\n", encoding="ascii")
    print(f"Built {archive.name}: {archive.stat().st_size} bytes; SHA256 {digest}")


if __name__ == "__main__":
    build()
