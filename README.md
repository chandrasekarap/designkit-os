# DesignKit OS

An open-source, local-first design system studio for designers and developers.

**[Launch DesignKit OS](https://chandrasekarap.github.io/designkit-os/)**

## Version 2.0

DesignKit OS brings foundations, token management and preview tools into one responsive workspace. There is no account, framework, dependency download, server API or telemetry in the application.

| Workspace | Features |
| --- | --- |
| Overview | Project switching, duplicate and rename, local save, import and backup |
| Color system | Five 11-step color families, OKLCH and RGB scales, separate light/dark semantic role overrides |
| Typography | Eight modular type sizes, font stacks, weight and line-height tokens |
| Layout & spacing | Editable mobile/tablet/desktop column grids, spacing, radius and elevation tokens |
| Component studio | Token-driven button, input, card, badge and alert specimens |
| Accessibility | WCAG text contrast comparisons, semantic role checks and manual usability review |
| Token export | CSS, grouped JSON, typed token JSON subset, portable editable project backups |

## Getting started

Use the hosted application or serve the source locally:

```sh
git clone https://github.com/chandrasekarap/designkit-os.git
cd designkit-os
python3 -m http.server 8080
```

Open http://localhost:8080. ES modules require an HTTP server rather than opening the HTML file directly.

### Test

With Node.js 20 or later, from the repository root:

```sh
node --test core.test.mjs
```

The calculation suite covers hex normalization, WCAG text contrast, RGB and OKLCH transforms, palettes, typography and spacing, semantic themes, grids, CSS and JSON exports, and project backup/import.

## Token formats

- **CSS:** primitive and semantic custom properties with a light default and `[data-theme="dark"]` overrides.
- **Grouped JSON:** palettes, type, spacing, radius, shadow, responsive grid settings, and both semantic themes.
- **Typed token JSON:** a limited typed representation of colors, dimensions and font weights; adapt it to your preferred token pipeline.
- **Project backup:** a versioned editable project file for moving between browsers.

Projects and display preferences use browser local storage. Export backups before clearing browser data or switching devices; there is no automatic cloud sync.

## Limitations and scope

The palette uses OKLCH interpolation with sRGB gamut reduction and preserves the user-selected color at step 500. Extreme source colors can produce closely spaced shades. Contrast checks apply to opaque solid text/background pairs only; they do not certify WCAG conformance. The component studio is a preview of token bindings, not a production-ready UI framework. The UX checklist is manual. The typed export is not a full interchange specification implementation. The application has no account-based synchronization or direct Figma integration.

## Development

See [CONTRIBUTING.md](CONTRIBUTING.md), [CHANGELOG.md](CHANGELOG.md) and the [issues tracker](https://github.com/chandrasekarap/designkit-os/issues).

Roadmap: richer component states and CSS snippets, semantic references and token aliases, additional export plugins, deeper keyboard and screen-reader review, and user-driven improvements.

Created as an independent project by Chandra Sekar. No employer or client designs or data are used.

## License

[MIT](LICENSE).

### Browser smoke tests

The optional development-only Playwright suite exercises navigation, project persistence, color and semantic editing, component previews, grid settings, exports, imports, and page-level overflow across seven mobile-sized screens.

```sh
npm install --no-package-lock
npx playwright install chromium
npm run test:browser
```

The static application itself has no runtime dependencies.
