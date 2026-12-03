# Source architecture

The website is deliberately buildless at runtime. HTML expresses page content, CSS expresses presentation, and JavaScript modules enhance specific interactions. The Python build copies a reviewed public directory and optionally adds deployment metadata. No framework, package download or server computation is required for visitors.

## Pages and assets

| Route | HTML | Page entry point | Styles |
| --- | --- | --- | --- |
| `/` | `src/index.html` | `assets/js/pages/home.js` | `accessibility.css`, `home.css` |
| `/soc/` | `src/soc/index.html` | `assets/js/pages/soc.js` | `accessibility.css`, `soc.css`, `soc-refinements.css` |
| `/animations/living-network/` | `src/animations/living-network/index.html` | `assets/js/pages/living-network.js` | `accessibility.css`, `living-network.css` |
| `/404.html` | `src/404.html` | none | `accessibility.css`, `home.css` |

The network animation is retained as an optional standalone asset. It is not silently added to the current homepage or SOC navigation.

## JavaScript modules

- `shared/theme-init.js` executes in the document head before styles and restores a strictly allowlisted light/dark preference. It is an external file, so no CSP inline-script exception is required.
- `shared/theme.js` owns theme controls on either page.
- `pages/home.js` owns replay of the finite homepage animation.
- `pages/soc.js` initializes the SOC page and batches scroll/resize work through `requestAnimationFrame`.
- `features/alert-journey.js` measures the SVG route and positions one illustrative alert through its four stages. Reduced-motion mode renders static cards instead.
- `features/logo-bounce.js` owns only the decorative logo motion. It does not control the page text or any business action.
- `features/navigation.js` owns mobile menu state, Escape handling and the hidden menu's focusability.
- `features/demo-request.js` owns the labelled dialog and plain-text brief download. It does not submit user information anywhere.
- `pages/living-network.js` owns the optional SVG transformation demonstration.

## Styling

The existing SOC base styles and refinements are separate to preserve the original visual behavior. Page styles are isolated by route, so homepage rules do not leak into the SOC page. `accessibility.css` contains common rules and reduced-motion behavior.

All logo variants are regular files under `assets/images/`. CSS references them relative to its own file. The browser font stack uses system fonts, avoiding a remote Google Fonts request. This can change exact letter shapes slightly from the original Geist rendering.

## Public boundaries

There is no backend and no environment secret needed by the client. The sole persisted application setting is `cassphere-theme`. The demo request lives only long enough to produce a visitor-controlled text download. Hosting services can independently record ordinary access logs.

Only `src/` is eligible for publication. The build rejects symlinks and unknown file types and emits `dist/`. The repository root, `.github/`, tests and documentation remain outside the deployed web root.
