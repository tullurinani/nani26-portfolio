from hashlib import sha256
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

    def test_release_assets(self):
        home = (ROOT / 'index.html').read_text(encoding='utf-8')
        build = ROOT / 'assets/build'
        for name in ('portfolio.js', 'main.css'):
            digest = sha256((build / name).read_bytes()).hexdigest()[:12]
            self.assertIn(f'assets/build/{name}?v={digest}"', home)
        pending = [build / 'portfolio.js']
        visited = set()
        while pending:
            path = pending.pop()
            if path in visited:
                continue
            visited.add(path)
            source = path.read_text(encoding='utf-8')
            # Vite lists async CSS in its preload map, outside import statements.
            for css in re.findall(r'''["']\./([^"']+\.css)["']''', source):
                stylesheet = path.parent / css
                self.assertTrue(stylesheet.is_file(), f'{path.name} needs {css}')
                self.assertGreater(stylesheet.stat().st_size, 0, css)
            for item in re.findall(r"""(?:from\s*|import\s*\(?\s*)["']\./([^"']+\.js)["']""", source):
                dependency = path.parent / item
                self.assertTrue(dependency.is_file(), f'{path.name} needs {item}')
                self.assertNotEqual(dependency.name, 'portfolio.js', 'Chunk imports the app entry again')
                pending.append(dependency)
        self.assertGreater(len(visited), 1, 'Expected a split production bundle')

    def test_secondary_entry(self):
        home = (ROOT / 'index.html').read_text(encoding='utf-8')
        page = (ROOT / 'amulya/index.html').read_text(encoding='utf-8')
        self.assertIn('<base href="/">', page)
        self.assertIn('<meta name="robots" content="noindex,nofollow,noarchive">', page)
        self.assertNotRegex(page, r'googletagmanager|window\.gtag|window\.dataLayer')
        self.assertNotIn('/amulya/', (ROOT / 'sitemap.xml').read_text(encoding='utf-8'))
        entries = r'(?:src|href)="(\.?/?assets/build/[^"]+)"'
        expected = re.findall(entries, home)
        self.assertEqual(len(expected), 2)
        self.assertCountEqual(re.findall(entries, page), expected)

    def test_complete_library(self):
        text = (ROOT / "ui/notes-data.js").read_text()
        self.assertIn('searchNotes', text)
        for topic in ('Saviynt', 'JML', 'JDBC', 'RBAC', 'SoD'):
            self.assertIn(topic, text)

    def test_resume_is_pdf(self):
        self.assertTrue((ROOT / "assets/Nani-Tulluri-Resume.pdf").read_bytes().startswith(b'%PDF'))


if __name__ == "__main__":
    unittest.main()
