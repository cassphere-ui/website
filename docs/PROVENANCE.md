# Provenance and changes

Prepared on 3 December 2026 from:

1. The user-supplied corporate homepage HTML.
2. The existing Cassphere SOC site's source, retrieved for this export.
3. The original project's standalone Living Network demonstration and four logo variants.

The existing deployed site and its source repository were not changed, pushed or redeployed while preparing this package. The export contains no Git history, source-repository credentials, internal hosting manifest or access-policy metadata.

## Intentional changes

- Converted the supplied one-file homepage into ordinary HTML, CSS, JavaScript and image files.
- Included the actual SOC page and changed homepage product links to local `soc/` routes.
- Separated SOC interactions into feature modules with guarded DOM/API access.
- Removed Google Fonts imports and embedded base64 logos. Logos are local files, and fonts use a system stack.
- Removed inline styles and scripts to support a same-origin CSP without `unsafe-inline` or `unsafe-eval`.
- Added an accessible skip link, modal labelling, keyboard menu handling, safe theme persistence and motion-reduced alert cards.
- Renamed the source's “Book a demo” controls to “Prepare a demo request”, matching their actual local-download behavior. Other product content and illustrative/placeholder disclosures remain.
- Added a not-found page, dependency-free checks/build scripts, tests, deployment workflow and security documentation.

No third-party JavaScript library or font is bundled. Logo and brand artwork are supplied Cassphere assets. The public availability of a repository does not itself grant a licence to reuse its code or branding. Select the intended licence separately.
