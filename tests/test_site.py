"""Regression coverage for public-file boundaries and portable, safe references."""
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

PROJECT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT / 'scripts'))
import build
from check import check_site, inspect_document, local_target
from security_policy import CSP


class SourceTests(unittest.TestCase):
    def test_supplied_site_passes_reviewed_static_checks(self):
        self.assertEqual(check_site(PROJECT / 'src'), [])

    def test_homepage_links_to_bundled_soc_not_preview_host(self):
        html = (PROJECT / 'src/index.html').read_text()
        self.assertIn('href="soc/"', html)
        self.assertIn('href="soc/#demo"', html)
        self.assertNotIn('chatgpt.site', html)

    def test_relative_routes_resolve_inside_project_prefix(self):
        root = PROJECT / 'src'
        self.assertEqual(local_target(root, root / 'soc/index.html', '../'), (root / 'index.html').resolve())
        self.assertEqual(local_target(root, root / 'index.html', 'soc/'), (root / 'soc/index.html').resolve())

    def test_path_traversal_and_remote_assets_are_rejected(self):
        root = PROJECT / 'src'
        for reference in ['../README.md', '%2e%2e/README.md', '/etc/passwd', '//attacker.example/x.js', 'javascript:alert(1)']:
            with self.subTest(reference=reference), self.assertRaises(ValueError):
                local_target(root, root / 'index.html', reference)

    def test_injected_inline_code_and_cdn_scripts_fail_validation(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            page = root / 'index.html'
            page.write_text(f'''<!doctype html><title>Fixture</title>
<meta name="description" content="Fixture"><meta http-equiv="Content-Security-Policy" content="{CSP}">
<button onclick="alert(1)">Test</button><script>alert(1)</script>
<script src="https://cdn.example/script.js"></script>''')
            errors = inspect_document(root, page)
            self.assertTrue(any('event handler' in item for item in errors))
            self.assertTrue(any('inline script' in item for item in errors))
            self.assertTrue(any('external' in item for item in errors))

    def test_meta_policy_does_not_claim_header_only_frame_ancestors(self):
        self.assertNotIn('frame-ancestors', CSP)
        self.assertNotIn('unsafe-inline', CSP)
        self.assertNotIn('unsafe-eval', CSP)


class BuildTests(unittest.TestCase):
    def test_github_user_site_has_no_repository_prefix(self):
        with patch.dict(os.environ, {'GITHUB_REPOSITORY': 'Example/Example.github.io'}):
            self.assertEqual(build.github_pages_url(), 'https://Example.github.io/')

    def test_github_project_site_keeps_repository_prefix(self):
        with patch.dict(os.environ, {'GITHUB_REPOSITORY': 'Example/cassphere'}):
            self.assertEqual(build.github_pages_url(), 'https://Example.github.io/cassphere/')

    def test_site_url_rejects_credentials_script_scheme_and_traversal(self):
        for candidate in ['javascript:alert(1)', 'http://example.com/', 'https://user:pass@example.com/', 'https://example.com/../', 'https://example.com/%2e%2e/', 'https://example.com/?token=private']:
            with self.subTest(candidate=candidate), self.assertRaises(ValueError):
                build.validate_site_url(candidate)

    def test_build_only_copies_public_source_and_generates_project_metadata(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source, destination = root / 'src', root / 'dist'
            source.mkdir()
            (source / 'index.html').write_text('<head></head>')
            for route in ['soc', 'animations/living-network']:
                (source / route).mkdir(parents=True, exist_ok=True)
                (source / route / 'index.html').write_text('<head></head>')
            (source / '404.html').write_text('<link href="assets/a.css"><a href="./">Home</a>')
            (root / 'private-note.txt').write_text('Do not publish')
            with patch.object(build, 'SOURCE', source), patch.object(build, 'DESTINATION', destination), patch('check.check_site', return_value=[]):
                build.build('https://example.github.io/cassphere/')
            self.assertFalse((destination / 'private-note.txt').exists())
            self.assertIn('https://example.github.io/cassphere/', (destination / 'sitemap.xml').read_text())
            self.assertIn('href="/cassphere/assets/a.css"', (destination / '404.html').read_text())
            self.assertIn('rel="canonical"', (destination / 'index.html').read_text())

    def test_build_refuses_symlinked_output_before_deleting_anything(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            original = root / 'untouched'
            original.mkdir()
            marker = original / 'important.txt'
            marker.write_text('Keep')
            alias = root / 'dist'
            alias.symlink_to(original, target_is_directory=True)
            with patch.object(build, 'DESTINATION', alias), self.assertRaises(ValueError):
                build.build()
            self.assertEqual(marker.read_text(), 'Keep')


if __name__ == '__main__':
    unittest.main()
