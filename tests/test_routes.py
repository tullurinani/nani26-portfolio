from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
import unittest
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
HOST = (ROOT / 'CNAME').read_text().strip()


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.links, self.ids, self.canonical = [], [], []
        self.feed(path.read_text(encoding='utf-8'))
        self.close()

    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        if 'id' in data:
            self.ids.append(data['id'])
        if data.get('rel') == 'canonical':
            self.canonical.append(data['href'])
        for key in ('src', 'href'):
            if key in data:
                self.links.append(data[key])


class Routes(unittest.TestCase):
    def test_pages(self):
        urls = [node.text for node in ET.parse(ROOT / 'sitemap.xml').iterfind('.//{*}loc')]
        self.assertEqual(len(urls), len(set(urls)))
        self.assertIn(f'https://{HOST}/', urls)
        for url in urls + [f'https://{HOST}/404.html']:
            with self.subTest(url=url):
                self.assertTrue(url.startswith(f'https://{HOST}/'))
                file = ROOT / urlsplit(url).path.lstrip('/')
                page = Page(file / 'index.html' if file.is_dir() else file)
                if url in urls:
                    self.assertEqual(page.canonical, [url])
                self.assertEqual(len(page.ids), len(set(page.ids)))
                for link in page.links:
                    dest = urlsplit(urljoin(url, link))
                    if dest.hostname != HOST:
                        continue
                    target = ROOT / unquote(dest.path).lstrip('/')
                    if target.is_dir():
                        target /= 'index.html'
                    self.assertTrue(target.is_file(), link)
                    if dest.fragment and dest.path != '/':
                        self.assertIn(unquote(dest.fragment), Page(target).ids, link)
