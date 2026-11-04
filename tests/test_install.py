import importlib.util
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("installer", ROOT / "install.py")
installer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(installer)


class InstallationTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory(prefix="hermes-uk-test-")
        self.addCleanup(self.temporary.cleanup)
        self.home = Path(self.temporary.name) / "Домівка Hermes"
        self.home.mkdir()
        self.config = b"display:\n  language: en\nplugins:\n  unrelated: true\n"
        (self.home / "config.yaml").write_bytes(self.config)
        (self.home / ".env").write_text("SENTINEL=do-not-touch\n")
        (self.home / "sessions").mkdir()
        (self.home / "sessions/private.txt").write_text("private-test-sentinel")

    def test_install_and_update_preserve_user_data_and_backup_plugin(self):
        self.assertIsNone(installer.install(self.home))
        target = self.home / "plugins" / installer.NAME
        self.assertEqual((target / "locales/uk.yaml").read_bytes(), (ROOT / "locales/uk.yaml").read_bytes())
        desktop = self.home / "desktop-plugins" / installer.NAME
        self.assertEqual((desktop / "plugin.js").read_bytes(), (ROOT / "desktop/plugin.js").read_bytes())
        (target / "local-change.txt").write_text("old-plugin-sentinel")
        backup = installer.install(self.home)
        self.assertEqual((backup / "agent/local-change.txt").read_text(), "old-plugin-sentinel")
        self.assertTrue((backup / "desktop/plugin.js").is_file())
        self.assertEqual((self.home / "config.yaml").read_bytes(), self.config)
        self.assertEqual((self.home / ".env").read_text(), "SENTINEL=do-not-touch\n")
        self.assertEqual((self.home / "sessions/private.txt").read_text(), "private-test-sentinel")

    def test_refuses_non_hermes_directory(self):
        with self.assertRaises(ValueError):
            installer.install(Path(self.temporary.name))

    def test_refuses_incomplete_package_without_changes(self):
        with patch.object(installer, "FILES", (*installer.FILES, "missing.file")):
            with self.assertRaises(ValueError):
                installer.install(self.home)
        self.assertFalse((self.home / "plugins").exists())

    def test_rolls_back_both_halves_after_publication_failure(self):
        installer.install(self.home)
        original = Path.rename
        def failing_rename(path, destination):
            if path.name == "desktop" and path.parent.name.startswith("hermes-uk-"):
                raise OSError("simulated write failure")
            return original(path, destination)
        with patch.object(Path, "rename", failing_rename):
            with self.assertRaises(OSError):
                installer.install(self.home)
        for relative in (f"plugins/{installer.NAME}/plugin.yaml", f"desktop-plugins/{installer.NAME}/plugin.js"):
            self.assertTrue((self.home / relative).is_file())
        self.assertEqual((self.home / "config.yaml").read_bytes(), self.config)


if __name__ == "__main__":
    unittest.main()
