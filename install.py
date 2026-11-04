"""Offline installation: standard library only, no network or configuration edits."""
import argparse
import json
import os
from pathlib import Path
import shutil
import tempfile
from datetime import datetime, timezone
from uuid import uuid4

NAME = "hermes-lang-uk-sms"
ROOT = Path(__file__).resolve().parent
FILES = ("plugin.yaml", "LICENSE", "NOTICE.txt", "coverage.json",
         "locales/uk.yaml", "locales/uk.tui.yaml", "locales/uk.desktop.yaml",
         "desktop/plugin.js")


def default_home():
    explicit = os.environ.get("HERMES_HOME", "").strip()
    if explicit:
        return Path(explicit).expanduser()
    suffix = os.environ.get("HERMES_DATA_DIR_SUFFIX", "")
    if os.name == "nt":
        return Path(os.environ.get("LOCALAPPDATA") or Path.home() / "AppData/Local") / ("hermes" + suffix)
    return Path.home() / (".hermes" + suffix)


def install(home):
    home = Path(home).expanduser().resolve()
    if not home.is_dir():
        raise ValueError("Hermes home does not exist. Start Hermes first or pass --home PATH.")
    if not any((home / marker).is_file() for marker in ("config.yaml", "state.db", ".env")):
        raise ValueError("This folder does not look like a Hermes home; use --home PATH.")
    targets = [home / "plugins" / NAME, home / "desktop-plugins" / NAME]
    for target in targets:
        if any(path.is_symlink() or (hasattr(path, "is_junction") and path.is_junction()) for path in (target, target.parent)):
            raise ValueError("Linked plugin directories are not supported; use Hermes' built-in installer.")
        if not target.resolve().is_relative_to(home):
            raise ValueError("Plugin destination escapes the selected Hermes home.")
        if target.resolve() == ROOT or ROOT.is_relative_to(target.resolve()):
            raise ValueError("Extract this package outside its installation directory first.")
        if target.exists() and not target.is_dir():
            raise ValueError(f"A file occupies the plugin directory: {target.name}")
    for relative in FILES:
        if not (ROOT / relative).is_file():
            raise ValueError(f"Incomplete package: {relative}")
    # Stage both halves before moving existing installations. Backups live outside
    # plugins/ so Hermes cannot discover and load the old copy alongside the new one.
    backup_root = home / "language-pack-backups"
    if backup_root.is_symlink() or (hasattr(backup_root, "is_junction") and backup_root.is_junction()):
        raise ValueError("Backup directory must not be a link.")
    backup = backup_root / (datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ") + "-" + uuid4().hex[:8])
    with tempfile.TemporaryDirectory(prefix="hermes-uk-", dir=home) as temporary:
        stage = Path(temporary)
        agent = stage / "agent"
        desktop = stage / "desktop"
        for relative in FILES:
            dest = agent / relative
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / relative, dest)
        desktop.mkdir()
        shutil.copyfile(ROOT / "desktop/plugin.js", desktop / "plugin.js")
        (desktop / ".hermes-package.json").write_text(json.dumps({
            "package": NAME, "source": str(targets[0] / "desktop"),
            "sourceMtimeMs": (agent / "desktop").stat().st_mtime * 1000,
        }), encoding="utf-8")
        moved = []
        installed = []
        try:
            for index, (candidate, target) in enumerate(zip((agent, desktop), targets)):
                target.parent.mkdir(parents=True, exist_ok=True)
                if target.exists():
                    backup.mkdir(parents=True, exist_ok=True)
                    previous = backup / ("agent" if index == 0 else "desktop")
                    target.rename(previous)
                    moved.append((previous, target))
                candidate.rename(target)
                installed.append(target)
        except Exception:
            for target in reversed(installed):
                shutil.rmtree(target)
            for previous, target in reversed(moved):
                previous.rename(target)
            raise
    return backup if moved else None


def main():
    parser = argparse.ArgumentParser(description="Install the Ukrainian Hermes language pack offline.")
    parser.add_argument("--home", type=Path, default=default_home(), help="Hermes data/profile directory")
    args = parser.parse_args()
    try:
        backup = install(args.home)
    except (OSError, ValueError) as exc:
        parser.exit(1, f"Installation failed / Помилка встановлення: {exc}\n")
    print("Files installed / Файли встановлено. Enable the plugin in Hermes / Увімкніть плагін у Hermes.")
    print("CLI: hermes plugins enable hermes-lang-uk-sms")
    print("CLI: hermes config set display.language uk")
    print("Desktop: enable the plugin, select Ukrainian, then restart / Увімкніть плагін, виберіть Українську та перезапустіть.")
    if backup:
        print(f"Previous plugin backup / Резервна копія плагіна: {backup}")


if __name__ == "__main__":
    main()
