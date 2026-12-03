# Cassphere website

A self-contained corporate website and Panoreon SOC product walkthrough, organized for a public GitHub repository and GitHub Pages.

The corporate homepage links to the included `soc/` page. It does not redirect visitors to a separate preview host. Logos, styles and scripts are local. There are no application package dependencies, third-party font requests, trackers or client-side API keys.

## Quick start

Requirements: Python 3.10+ and Node.js 20+ for JavaScript syntax checks and the small theme test suite. A modern browser is needed for the interactive demonstrations. There is no `npm install` step.

From this folder:

```sh
python3 scripts/check.py
python3 -m unittest discover -s tests -v
node --test tests/theme.test.mjs
python3 scripts/serve.py
```

Open **http://127.0.0.1:8000/**. The preview server builds the site, serves only `dist/`, binds to loopback, disables directory listings and adds security headers. It is a development server, not a production hosting service.

Equivalent convenience commands are available: `npm run check`, `npm test`, `npm run dev`, and `npm run build`. These commands do not download packages.

Do not double-click HTML files to test the site: browsers restrict JavaScript modules on `file://` URLs. Use the local HTTP server.

## Project layout

| Location | Purpose |
| --- | --- |
| `src/index.html` | Corporate homepage |
| `src/soc/index.html` | Panoreon product page and illustrative alert journey |
| `src/animations/living-network/index.html` | Optional, standalone SOC transformation animation retained from the original project |
| `src/404.html` | Not-found page |
| `src/assets/css/` | Homepage, SOC, refinement, network and accessibility styles |
| `src/assets/js/pages/` | Entry points for each page |
| `src/assets/js/shared/` | Shared theme initialization and controls |
| `src/assets/js/features/` | Alert journey, mobile navigation, local demo brief and decorative logo animation |
| `src/assets/images/` | Four local Cassphere logos for light/dark backgrounds |
| `scripts/` | Dependency-free checks, build, local server and browser policy |
| `tests/` | Security and deployment regression tests |
| `.github/workflows/pages.yml` | Checks pull requests; builds and deploys `main` to GitHub Pages |
| `.github/dependabot.yml` | Weekly update proposals for pinned GitHub Actions |
| `dist/` | Generated, public-only deployment output; ignored by Git |
| `docs/` | Deployment, maintenance, security review and provenance notes |

Edit files in **`src/`**, not `dist/`. Re-run the checks and build after changes. The source files are intentionally readable, rather than bundled or minified.

## Publish on GitHub Pages

1. Create a GitHub repository and add the contents of this folder. Include `.github/`, `.gitignore`, `.gitattributes` and `.editorconfig`.
2. Push the repository to its `main` branch.
3. In **Settings → Pages → Build and deployment → Source**, choose **GitHub Actions**.
4. In **Actions**, run **Check and deploy static website**, or push another reviewed commit to `main`.
5. Once GitHub provisions the site, enable **Enforce HTTPS** in Pages settings. If using a custom domain, follow `docs/DEPLOYMENT.md` before switching DNS.

The workflow validates source, runs tests, builds `dist/`, then uploads and deploys only that directory. Pull requests never run the deployment jobs. No personal access token, cloud key or user-provided secret is required; GitHub supplies the scoped workflow token and OIDC identity.

User sites (`owner.github.io`) and project sites (`owner.github.io/repository/`) are supported. Relative page/asset links keep the SOC route working under either path. The build derives canonical URLs, sitemap and not-found-page asset paths from the GitHub repository. For a custom domain, set the repository variable **`SITE_URL`** to its full HTTPS URL, including a trailing slash.

A typical first push (replace the repository URL with your own; use your normal GitHub authentication, not a token embedded in the URL):

```sh
git init -b main
git add .
git commit -m "Add Cassphere website"
git remote add origin https://github.com/YOUR_ORG/YOUR_REPOSITORY.git
git push -u origin main
```

Detailed setup and rollback instructions: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## What the demo does

The SOC walkthrough is illustrative. It does not connect to a real SIEM, EDR, agent, customer environment or SOC backend. Report visuals remain labelled placeholders.

**Prepare a demo request** opens a local brief generator. The organisation and selected interest are written into a plain-text download in the visitor's browser. Nothing is sent to Cassphere, no meeting is booked, and those fields are not stored by the application. The interface states this explicitly. The existing public contact address is retained.

A working lead form, scheduling service, analytics or backend would be a separate integration. See [SECURITY.md](SECURITY.md) before adding one.

## Browser behavior

- Light/dark preference is shared between the homepage and SOC page, using one local-storage key with a two-value allowlist.
- The homepage artwork can replay its finite animation.
- The SOC page keeps the same illustrative alert connected through four stages.
- Keyboard navigation, skip links, a labelled modal and Escape-to-close navigation are included.
- Reduced-motion users receive static alert cards instead of the travelling alert. Decorative animations are disabled. Changes to the operating-system motion preference take effect after reloading the page.
- The optional network animation supports keyboard, pointer and touch activation.
- Without JavaScript, the marketing content and ordinary navigation remain readable, with a contact fallback.

## Security and release review

Read [SECURITY.md](SECURITY.md) and [docs/SECURITY_REVIEW.md](docs/SECURITY_REVIEW.md). The checks and manual review reduce known risks; they are not an independent penetration test or a guarantee of complete security.

The supplied release includes a ready-built `dist/` for inspection or another static host. It is generated and ignored by Git. Do not publish the entire repository as a generic web-server document root: serve **`dist/` only**.

Source and asset provenance: [docs/PROVENANCE.md](docs/PROVENANCE.md). No open-source licence has been selected for Cassphere's code or branding; choose the intended licence before inviting external reuse.
