# Security policy and implementation notes

## Scope

This project is a public marketing website, not the Cassphere security product or its backend. It has no accounts, administrative actions, database, uploaded files, credentials or connection to customer security systems.

Security-related reports can be sent privately to the existing business contact, **cassphere.ltd@gmail.com**. Do not put secrets, exploit payloads containing real customer data or live credentials into a public issue. This file does not promise a response deadline or establish a bug-bounty programme.

## Controls in this version

- External scripts, styles, fonts and image hosts are not required.
- Each page starts with a restrictive Content Security Policy. Scripts and styles must come from this origin. Inline scripts, inline event handlers, inline styles, `eval`, plugins and form submissions are blocked.
- `connect-src 'none'` prevents application fetch/XHR/WebSocket connections. No application analytics or tracking endpoint is configured.
- `base-uri 'none'` prevents injected base elements from redirecting relative resources.
- Browser-controlled display values use text nodes/`textContent`, not HTML insertion. The demo brief is a fixed-name `text/plain` download, not rendered markup.
- Theme storage accepts only `light` or `dark` and tolerates storage-denied environments.
- Build output is limited to reviewed public source files. Symlinks and unexpected file types are refused.
- GitHub Actions are pinned to full commit hashes. Pull requests run without deployment permissions. Only the `main` deployment job receives Pages/OIDC write permissions.
- No production package dependency install occurs, and no authentication token is shipped in the release.

## Important platform boundaries

The HTML CSP is active on GitHub Pages, including under repository subpaths. It cannot set HTTP-only policies such as `frame-ancestors`, HSTS, `X-Content-Type-Options` or `X-Frame-Options`. An HTML `<meta>` declaration of those response headers would not be an equivalent control, so the site does not pretend to configure them.

The local preview sets CSP with `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, a referrer policy and a permissions policy. Those local headers do **not** mean GitHub Pages serves the same headers. Consult `docs/SECURITY_REVIEW.md` for the deployment decision.

GitHub and the final hosting/CDN service can keep access logs. The absence of application analytics does not mean the hosting provider receives no request metadata.

## Before exposing the repository

- Enable two-factor authentication for repository maintainers.
- Require reviewed pull requests, passing checks and protection against force-pushing `main`.
- Protect the `github-pages` environment so only the intended branch can deploy. Add reviewers if your GitHub plan supports them.
- Enable GitHub secret scanning/push protection where available. `.gitignore` is not a secret scanner and cannot remove previously committed secrets.
- Keep the repository, workflow actions and development runtimes current. Review Dependabot changes rather than merging them blindly.
- If credentials were ever committed in your own copy, rotate them and remove them from history before publication. This source package contains no Git history.

## Adding a real form, scheduling service or analytics

Do not put an API secret into an HTML file, browser script, public environment variable or generated asset. Use a server-side handler on an appropriate host and keep its credentials server-side.

A new endpoint needs explicit design for data minimisation, input validation, size limits, origin/CSRF handling where relevant, rate limiting, spam controls, safe logging and retention. Update the CSP to allow only the exact service that is needed. If a third-party script is introduced, document and review its access to the page and visitor data.

Never connect the marketing site directly to a privileged SOC service or expose customer telemetry, live threat investigations or product administration through this repository.
