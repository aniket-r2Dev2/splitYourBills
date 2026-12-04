"""Validate tracked documentation and brand assets without third-party dependencies."""
import re
import subprocess
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class DocumentationTests(unittest.TestCase):
    def test_readme_references(self):
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        self.assertTrue(readme.startswith("# Splitlume\n"))
        for target in re.findall(r"\]\(([^)]+)\)", readme):
            if not target.startswith(("https://", "http://", "#")):
                self.assertTrue((ROOT / target.split("#")[0]).is_file(), target)
        self.assertIn("splitlume.heyaniket.com (planned, not deployed)", readme)

    def test_roadmap(self):
        road = (ROOT / "ROADMAP.md").read_text(encoding="utf-8")
        for phase in range(5):
            self.assertRegex(road, rf"(?m)^## P{phase}\b")
            self.assertIn(f"#{13 + phase}", road)
        for phrase in ("IndexedDB", "SecureStore", "backup/restore", "exact-head", "Cloudflare Pages"):
            self.assertIn(phrase, road)
        self.assertGreaterEqual(road.count("Acceptance:"), 5)

    def test_logo(self):
        root = ET.parse(ROOT / "assets/brand/splitlume.svg").getroot()
        ns = "{http://www.w3.org/2000/svg}"
        self.assertEqual(root.tag, ns + "svg")
        self.assertEqual(root.attrib["viewBox"], "0 0 64 64")
        self.assertEqual(root.findtext(ns + "title"), "Splitlume")
        for el in root.iter():
            self.assertIn(el.tag, {ns + t for t in ("svg", "title", "rect", "path")})
            for key, value in el.attrib.items():
                self.assertFalse(key.lower().startswith("on"))
                self.assertNotIn("url(", value.lower())

    def test_original_brand(self):
        # Assemble the forbidden legacy competitor identifier without storing it verbatim.
        forbidden = ("split" + "wise").casefold()
        files = subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT).split(b"\0")
        for raw in filter(None, files):
            path = ROOT / raw.decode()
            if path.is_file():
                data = path.read_bytes()
                if b"\0" not in data:
                    self.assertNotIn(forbidden, data.decode("utf-8", errors="replace").casefold(), str(path.relative_to(ROOT)))

if __name__ == "__main__":
    unittest.main(verbosity=2)
