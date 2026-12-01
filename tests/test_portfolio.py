from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]


class PortfolioSmokeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.home = (ROOT / "index.html").read_text(encoding="utf-8")
        cls.learning_index = (ROOT / "docs/learning/README.md").read_text(encoding="utf-8")

    def test_homepage_has_professional_metadata(self):
        self.assertIn('<title>Nani Tulluri | IAM, Saviynt & Java Portfolio</title>', self.home)
        self.assertIn('name="description"', self.home)
        self.assertIn('rel="canonical"', self.home)

    def test_primary_sections_are_present(self):
        sections = re.findall(r'<section\b[^>]*\bid="([^"]+)"', self.home)
        self.assertEqual(sections, ["about", "skills", "projects"])
        self.assertNotIn("Trainee Software Engineer", self.home)

    def test_homepage_links_and_assets_resolve(self):
        for link in re.findall(r'(?:href|src)="([^"]+)"', self.home):
            if link.startswith("#"):
                self.assertIn(f'id="{link[1:]}"', self.home)
            elif link.startswith(("https:", "mailto:")):
                continue
            else:
                path = ROOT / link
                if path.is_dir():
                    path = path / "index.html"
                self.assertTrue(path.is_file(), link)

    def test_learning_library_contains_core_topics(self):
        for topic in ("Saviynt", "SailPoint", "Java", "JDBC", "Segregation of Duties"):
            self.assertIn(topic, self.learning_index)

    def test_contact_and_profile_links_are_present(self):
        for value in ("tullurinani26@gmail.com", "https://www.linkedin.com/in/nanitulluri/", "https://github.com/tullurinani"):
            self.assertIn(value, self.home)

if __name__ == "__main__":
    unittest.main()
