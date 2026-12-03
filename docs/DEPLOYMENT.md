# Deployment and operations

## GitHub setup

The checked-in workflow uses GitHub Pages' artifact deployment. Set **Settings → Pages → Source → GitHub Actions**. Use a `main` default branch, or deliberately update both the workflow triggers and its deployment conditions if another branch is required.

The deployment URL appears in the workflow's `github-pages` environment. Source checks and tests also run on pull requests; publishing is restricted to a non-PR run on `main`.

The top-level actions are pinned to these vendor releases, checked on 3 December 2026:

| Action | Release | Full commit |
| --- | --- | --- |
| `actions/checkout` | 7.0.1 | `3d3c42e5aac5ba805825da76410c181273ba90b1` |
| `actions/upload-pages-artifact` | 5.0.0 | `fc324d3547104276b827a68afc52ff2a11cc49c9` |
| `actions/deploy-pages` | 5.0.1 | `368f82528645a54fb793d4d04e342629a3f51346` |

Dependabot proposes future GitHub Actions updates. Vendor actions can have their own internal dependencies; pinning top-level actions does not remove the need to monitor the vendors.

## Local validation and build

```sh
python3 scripts/check.py
python3 -m unittest discover -s tests -v
node --test tests/theme.test.mjs
python3 scripts/build.py
```

`dist/` contains only public website files. Documentation, tests, source-control data, workflow configuration and local environment files are not copied into it.

For canonical URLs and a sitemap outside GitHub Actions:

```sh
python3 scripts/build.py --site-url https://example.com/
```

Replace `https://example.com/` with the actual production URL. HTTPS is required, and credentials, queries and fragment identifiers are rejected. Without a configured production URL, the build does not invent a canonical domain or sitemap location.

In GitHub Actions, `--github-pages` derives the right root/project prefix from `GITHUB_REPOSITORY`. A custom `SITE_URL` overrides that derivation. Do not use the localhost preview URL as the production `SITE_URL`.

## Custom domain

1. Configure and verify the custom domain through GitHub Pages settings before changing production DNS.
2. Set the repository variable `SITE_URL` to the exact HTTPS production origin/path.
3. If you maintain domain settings in source, add the correct hostname, without a URL scheme or path, to `src/CNAME`. No placeholder CNAME is shipped.
4. Configure the DNS records shown by GitHub, wait for verification and certificate provisioning, then enforce HTTPS.
5. Check root, `/soc/`, anchor links, logo assets and the 404 page at the final domain.

Do not leave a stale DNS record pointing at an unclaimed Pages site after removing or moving a repository. Revisit domain ownership whenever hosting changes.

## Publishing scope

The workflow deploys only `dist/`. For another host, use that directory as its web root. Source and scripts contain maintenance information that belongs in the repository, not the deployed marketing site.

GitHub Pages is appropriate for this static, public website. It does not run a Python server, a Node.js server, an API, authentication middleware or a contact-form backend for this project. The Python server in this repository is local-only.

## Headers

HTML CSP and referrer policy are included in the documents. See `SECURITY.md` for the protections that require actual HTTP response headers.

If full response-header control is required, place the static site on a host or controlled edge layer that supports it. The recommended additional policies are:

```text
Content-Security-Policy: <the reviewed policy in scripts/security_policy.py>; frame-ancestors 'none'
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: no-referrer
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
```

Configure HSTS only after confirming valid HTTPS on the production domain. Do not add `includeSubDomains` or preload without reviewing all affected subdomains. Do not put `_headers` or `.htaccess` into a GitHub Pages repository and assume GitHub will apply it.

## Rollback and maintenance

Revert the problematic source commit through a reviewed pull request and redeploy the resulting `main` branch. For an urgent restoration, use an already reviewed known-good commit according to your repository's branch-protection process. Do not grant broad tokens or bypass review rules just to deploy a static page.

After every content or animation change, re-run checks and tests. Review both pages, both themes, keyboard operation, the modal, reduced-motion mode and narrow screens. Check for failed local assets and CSP violations in browser developer tools.

## Official references

- [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Custom GitHub Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [HTTPS for GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https)
- [Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy)
