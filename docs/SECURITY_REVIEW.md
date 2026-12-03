# Security review and verification record

Prepared: 3 December 2026.

## Review scope

This review covers the supplied static marketing source, local interactions, source/deployment boundaries and the included GitHub Pages workflow. It does not audit the Cassphere SOC product, its infrastructure, GitHub's services, a future production DNS configuration or any backend.

## Findings addressed

| Area | Change |
| --- | --- |
| External preview dependency | Corporate product links now use the included SOC page. |
| External font loading | Removed Google Fonts imports and switched to a system font stack. |
| Embedded scripts/styles | Extracted scripts and styles, removed static inline style attributes, and added restrictive meta CSP. |
| Input handling | Demo values become plain text in a fixed-name download, never rendered HTML. |
| Stored theme values | Allowlisted `dark`/`light` with a storage-failure fallback. |
| Deployment leakage | Only reviewed public source files are copied; private repository/configuration material is excluded. |
| Workflow permissions | Read-only PR build. Only the main deployment job gets Pages/OIDC write access. |
| Supply-chain drift | Full commit pins on vendor actions and weekly Dependabot proposals. |
| Accessibility fallback | Labelled dialog, keyboard navigation, no-JS content and static reduced-motion cards. |

## Automated checks

- Parse HTML and check internal links, fragment targets, duplicate IDs, image alt attributes and all local resources.
- Reject active embedded elements, inline handlers/scripts/styles, executable/external resource URLs and unexpected CSP changes.
- Verify JavaScript module imports and parse every JavaScript file with Node.
- Check for several high-signal credential patterns. This is not an exhaustive secret scanner.
- Test route traversal rejection, root/project GitHub Pages URLs, HTTPS production URL validation, build-output isolation and symlink refusal.
- Test hostile/malformed stored theme values and storage-denied behavior.

These tests are included so future contributors can reproduce the checks.

## Browser smoke checks

Performed in a desktop Chromium browser on a local preview with the HTTP CSP active:

- Homepage renders and its local Panoreon link reaches the bundled SOC page.
- Theme switching works and the preference persists across both pages.
- SOC journey advances from received to investigation and then recorded case state.
- Demo request opens, closes, restores focus and produces a completed local text download.
- A literal HTML-shaped organisation string remains text and creates no injected image element.
- The optional SVG network route loads with keyboard-accessible activation.
- No application CSP violation or JavaScript error was observed in the reviewed browser console. Unrelated browser-extension metadata errors were excluded from this result.

Responsive breakpoints and reduced-motion fallback are present and source-reviewed. This record does not claim a physical-device test, a complete screen-reader audit or full cross-browser certification. Re-test those paths on the final domain and your supported devices before launch.

## Remaining deployment decisions

1. Configure the actual GitHub repository, protected branch and Pages environment; those services have not been changed by this export.
2. Verify the production domain and enforce HTTPS.
3. Decide whether the host's response-header control is sufficient for your threat model. The HTML CSP does not supply HTTP-only clickjacking policies or HSTS.
4. Confirm the public contact address, final product naming and placeholder/report content are approved for the intended audience.
5. Choose a licence if external code reuse is intended.

This is a source review plus regression/browser smoke testing, not an independent penetration test or a guarantee that no vulnerability exists.
