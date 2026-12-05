from pathlib import Path
from urllib.parse import urlsplit, unquote
import re
import unittest


ROOT = Path(__file__).resolve().parents[1]


class PortfolioSmokeTests(unittest.TestCase):
    def test_static_entry(self):
        home = (ROOT / "index.html").read_text()
        for target in re.findall(r'(?:src|href)="([^"]+)"', home):
            if target.startswith(("https:", "mailto:")):
                continue
            path = ROOT / unquote(urlsplit(target).path).lstrip("/")
            self.assertTrue((path / "index.html" if path.is_dir() else path).is_file(), target)
        self.assertIn('rel="canonical"', home)
        self.assertIn('name="description"', home)

    def test_complete_library(self):
        text = (ROOT / "ui/notes-data.js").read_text()
        self.assertIn('searchNotes', text)
        for topic in ('Saviynt', 'JML', 'JDBC', 'RBAC', 'SoD'):
            self.assertIn(topic, text)

    def test_resume_is_pdf(self):
        self.assertTrue((ROOT / "assets/Nani-Tulluri-Resume.pdf").read_bytes().startswith(b'%PDF'))


if __name__ == "__main__":
    unittest.main()
