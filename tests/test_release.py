"""Exercise the ZIP exactly as a recipient installs it; detect unintended payloads."""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
import zipfile

ROOT = Path(__file__).resolve().parents[1]


class ReleaseTests(unittest.TestCase):
    def test_archive_is_public_payload_and_installs_from_unicode_path(self):
        version = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["version"]
        archive = ROOT / "dist" / f"hermes-lang-uk-sms-{version}.zip"
        self.assertTrue(archive.is_file(), "Run python scripts/build.py before the tests")
        with tempfile.TemporaryDirectory(prefix="hermes-uk-release-") as temporary:
            work = Path(temporary)
            extracted = work / "Мовний пакет"
            with zipfile.ZipFile(archive) as bundle:
                for member in bundle.namelist():
                    self.assertNotIn("..", Path(member).parts)
                    self.assertNotIn(".git", Path(member).parts)
                    self.assertNotIn(".env", Path(member).parts)
                    self.assertNotIn(".hermes-package.json", Path(member).parts)
                    self.assertFalse(member.endswith((".db", ".log", ".exe", ".pyc")))
                bundle.extractall(extracted)
            package = extracted / f"hermes-lang-uk-sms-{version}"
            home = work / "Дані Hermes"
            home.mkdir()
            original = b"display:\n  language: en\n"
            (home / "config.yaml").write_bytes(original)
            run = subprocess.run([sys.executable, str(package / "install.py"), "--home", str(home)],
                                 capture_output=True, text=True, encoding="utf-8",
                                 env={**os.environ, "PYTHONUTF8":"1"})
            self.assertEqual(run.returncode, 0, run.stdout + run.stderr)
            self.assertEqual((home / "config.yaml").read_bytes(), original)
            self.assertEqual((home / "desktop-plugins/hermes-lang-uk-sms/plugin.js").read_bytes(), (ROOT / "desktop/plugin.js").read_bytes())
            self.assertIn("hermes plugins enable", run.stdout)
            for link in ("docs/VERIFICATION.md", "docs/DEVELOPMENT.md", "README.uk.md", "README.md"):
                self.assertTrue((package / link).is_file())


if __name__ == "__main__":
    unittest.main()
