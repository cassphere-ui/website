#!/usr/bin/env python3
"""Check the static site's links, imports and browser-security invariants.

Uses only the Python standard library. This is a regression check, not a
replacement for dependency monitoring, a browser review or a penetration test.
"""
from __future__ import annotations
import argparse
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
import re
import shutil
import subprocess
import sys
from urllib.parse import unquote, urlsplit

PROJECT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT / 'scripts'))
from security_policy import CSP


class Document(HTMLParser):
    def __init__(self, markup: str):
        super().__init__(convert_charrefs=True)
        self.elements = []
        self.feed(markup)

    def handle_starttag(self, tag, attributes):
        self.elements.append((tag, dict(attributes)))

    handle_startendtag = handle_starttag

    @property
    def ids(self):
        return [attrs['id'] for _, attrs in self.elements if attrs.get('id')]


def local_target(root: Path, owner: Path, reference: str) -> Path:
    """Resolve a relative URL, rejecting repository escapes and symlink targets."""
    parsed = urlsplit(reference)
    decoded = unquote(parsed.path)
    if parsed.scheme or parsed.netloc or decoded.startswith('/') or '\\' in decoded:
        raise ValueError('Expected a portable relative URL')
    target = (owner.parent / decoded).resolve() if decoded else owner.resolve()
    root = root.resolve()
    if not target.is_relative_to(root):
        raise ValueError('URL escapes the published source directory')
    if target.is_dir():
        target /= 'index.html'
    if not target.is_file():
        raise ValueError('Referenced file is missing')
    return target


def inspect_document(root: Path, path: Path) -> list[str]:
    document = Document(path.read_text(encoding='utf-8'))
    errors = []
    label = str(path.relative_to(root))
    counts = Counter(document.ids)
    for identifier, count in counts.items():
        if count > 1:
            errors.append(f'{label}: duplicate id {identifier!r}')
    policies = [a.get('content') for tag, a in document.elements
                if tag == 'meta' and a.get('http-equiv', '').lower() == 'content-security-policy']
    if policies != [CSP]:
        errors.append(f'{label}: missing or changed reviewed Content Security Policy')
    if not any(tag == 'title' for tag, _ in document.elements):
        errors.append(f'{label}: missing document title')
    if not any(tag == 'meta' and a.get('name') == 'description' for tag, a in document.elements):
        errors.append(f'{label}: missing description')
    for tag, attrs in document.elements:
        if tag in {'base', 'object', 'embed'}:
            errors.append(f'{label}: unsupported active element {tag}')
        if tag == 'style' or 'style' in attrs or any(key.startswith('on') for key in attrs):
            errors.append(f'{label}: inline style or event handler')
        if tag == 'script' and not attrs.get('src'):
            errors.append(f'{label}: inline script')
        if tag == 'img' and 'alt' not in attrs:
            errors.append(f'{label}: image without alternate text')
        if attrs.get('target') == '_blank' and 'noopener' not in attrs.get('rel', '').split():
            errors.append(f'{label}: new-tab link lacks noopener')
        for field in ('href', 'src', 'action', 'poster'):
            reference = attrs.get(field)
            if reference is None:
                continue
            parsed = urlsplit(reference)
            if parsed.scheme == 'mailto' and tag == 'a':
                continue
            if parsed.scheme or parsed.netloc:
                errors.append(f'{label}: external or executable {field}: {reference[:100]}')
                continue
            try:
                target = local_target(root, path, reference)
                if parsed.fragment and target.suffix == '.html':
                    target_ids = Document(target.read_text(encoding='utf-8')).ids
                    if unquote(parsed.fragment) not in target_ids:
                        raise ValueError('Missing fragment target')
            except ValueError as error:
                errors.append(f'{label}: {reference!r}: {error}')
    return errors


def check_site(root: Path) -> list[str]:
    errors = []
    if not (root / 'index.html').is_file() or not (root / 'soc/index.html').is_file():
        return ['Corporate homepage and SOC route must both exist']
    for path in sorted(root.rglob('*')):
        if path.is_symlink():
            errors.append(f'{path}: symbolic links are not publishable')
            continue
        if not path.is_file():
            continue
        if path.suffix == '.html':
            errors.extend(inspect_document(root, path))
        if path.suffix in {'.html', '.css', '.js'}:
            text = path.read_text(encoding='utf-8')
            if 'cassphere-company.effervescentmagnolia8.chatgpt.site' in text:
                errors.append(f'{path.name}: link still depends on the old preview host')
            if re.search(r'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}', text):
                errors.append(f'{path.name}: possible embedded secret')
        if path.suffix == '.css':
            text = path.read_text(encoding='utf-8')
            if '@import' in text:
                errors.append(f'{path.name}: CSS imports must be bundled locally')
            for reference in re.findall(r'url\(\s*[\'\"]?([^\)\'\"]+)[\'\"]?\s*\)', text):
                if reference.startswith('#'):
                    continue
                try:
                    local_target(root, path, reference)
                except ValueError as error:
                    errors.append(f'{path.name}: CSS URL {reference!r}: {error}')
        if path.suffix == '.js':
            text = path.read_text(encoding='utf-8')
            if re.search(r'\beval\s*\(|new\s+Function\s*\(|\.innerHTML\s*=|document\.write\s*\(', text):
                errors.append(f'{path.name}: executable or HTML-injection sink')
            for reference in re.findall(r'(?:\bfrom\s*|\bimport\s*)[\'\"]([^\'\"]+)[\'\"]', text):
                try:
                    local_target(root, path, reference)
                except ValueError as error:
                    errors.append(f'{path.name}: module import {reference!r}: {error}')
    return errors


def syntax_check(root: Path) -> list[str]:
    node = shutil.which('node')
    if not node:
        return ['Node.js is required to check JavaScript syntax (Node 20+ recommended)']
    errors = []
    for script in sorted(root.rglob('*.js')):
        result = subprocess.run([node, '--check', str(script)], capture_output=True, text=True)
        if result.returncode:
            errors.append(f'{script.name}: JavaScript syntax check failed\n{result.stderr}')
    return errors


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--directory', default='src', choices=['src', 'dist'])
    args = parser.parse_args()
    root = PROJECT / args.directory
    errors = check_site(root) + syntax_check(root)
    if errors:
        print('\n'.join(errors), file=sys.stderr)
        return 1
    print(f'PASS: routes, links, assets, imports, CSP and JavaScript syntax ({args.directory}).')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
