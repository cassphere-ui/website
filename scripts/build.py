#!/usr/bin/env python3
"""Build only public files into dist/; optionally emit canonical URLs and sitemap."""
from __future__ import annotations
import argparse
from html import escape
import os
from pathlib import Path
import shutil
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree as ET

PROJECT = Path(__file__).resolve().parents[1]
SOURCE = PROJECT / 'src'
DESTINATION = PROJECT / 'dist'
ALLOWED = {'.html', '.css', '.js', '.webp', '.png', '.svg', '.ico', '.txt', '.xml', '.json'}


def validate_site_url(value: str) -> str:
    parsed = urlsplit(value)
    if parsed.scheme != 'https' or not parsed.hostname or parsed.username or parsed.password or parsed.query or parsed.fragment:
        raise ValueError('SITE_URL must be an HTTPS public URL without credentials, query or fragment')
    if any(part in {'.', '..'} for part in unquote(parsed.path).split('/')) or '\\' in value:
        raise ValueError('SITE_URL must not contain path traversal')
    return value.rstrip('/') + '/'


def github_pages_url() -> str:
    repository = os.environ.get('GITHUB_REPOSITORY', '')
    if repository.count('/') != 1:
        raise ValueError('--github-pages requires GITHUB_REPOSITORY=owner/repository')
    owner, name = repository.split('/')
    if not owner or not name:
        raise ValueError('Invalid GitHub repository')
    suffix = '' if name.lower() == f'{owner}.github.io'.lower() else name + '/'
    return f'https://{owner}.github.io/{suffix}'


def build(site_url: str | None = None) -> None:
    if site_url:
        site_url = validate_site_url(site_url)
    from check import check_site
    errors = check_site(SOURCE)
    if errors:
        raise ValueError('\n'.join(errors))
    if DESTINATION.is_symlink():
        raise ValueError('Refusing to replace a symlinked dist directory')
    if DESTINATION.exists():
        shutil.rmtree(DESTINATION)
    DESTINATION.mkdir()
    for source in sorted(SOURCE.rglob('*')):
        if source.is_symlink():
            raise ValueError(f'Symlink rejected: {source}')
        if not source.is_file():
            continue
        if source.suffix not in ALLOWED and source.name not in {'.nojekyll', 'CNAME'}:
            raise ValueError(f'Unexpected public file type: {source.relative_to(SOURCE)}')
        target = DESTINATION / source.relative_to(SOURCE)
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, target)
    if site_url:
        site_url = validate_site_url(site_url)
        namespace = 'http://www.sitemaps.org/schemas/sitemap/0.9'
        ET.register_namespace('', namespace)
        sitemap = ET.Element(f'{{{namespace}}}urlset')
        for route in ['', 'soc/', 'animations/living-network/']:
            ET.SubElement(ET.SubElement(sitemap, f'{{{namespace}}}url'), f'{{{namespace}}}loc').text = site_url + route
        ET.ElementTree(sitemap).write(DESTINATION / 'sitemap.xml', encoding='utf-8', xml_declaration=True)
        (DESTINATION / 'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {site_url}sitemap.xml\n', encoding='utf-8')
        for relative, route in [('index.html', ''), ('soc/index.html', 'soc/'), ('animations/living-network/index.html', 'animations/living-network/')]:
            page = DESTINATION / relative
            text = page.read_text(encoding='utf-8')
            text = text.replace('</head>', f'<link rel="canonical" href="{escape(site_url + route, quote=True)}">\n</head>')
            page.write_text(text, encoding='utf-8')
        # GitHub serves 404.html at arbitrary missing URLs. Its assets need base-path URLs.
        not_found = DESTINATION / '404.html'
        base_path = urlsplit(site_url).path
        text = not_found.read_text(encoding='utf-8').replace('href="assets/', f'href="{base_path}assets/').replace('src="assets/', f'src="{base_path}assets/').replace('href="./"', f'href="{base_path}"')
        not_found.write_text(text, encoding='utf-8')
    print('Built public-only static site in dist/.')


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--site-url', default=os.environ.get('SITE_URL') or None)
    parser.add_argument('--github-pages', action='store_true')
    args = parser.parse_args()
    try:
        site_url = args.site_url or (github_pages_url() if args.github_pages else None)
        build(site_url)
    except ValueError as error:
        parser.exit(1, f'Build refused: {error}\n')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
