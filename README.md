# DesignKit OS

An open-source, local-first design system studio for designers and developers.

**[Launch DesignKit OS](https://chandrasekarap.github.io/designkit-os/)**

## Version 3.0

DesignKit OS brings foundations, token management and preview tools into one responsive workspace. There is no account, framework, dependency download, server API or telemetry in the application.

| Workspace | Features |
| --- | --- |
| Overview | Project switching, duplicate and rename, local save, import and backup |
| Color system | Five 11-step color families, OKLCH and RGB scales, separate light/dark semantic role overrides |
| Typography | Eight modular type sizes, font stacks, weight and line-height tokens |
| Layout & spacing | Editable mobile/tablet/desktop column grids, spacing, radius and elevation tokens |
| Component studio | Token-driven button, input, card, badge and alert specimens |
| Accessibility | WCAG text contrast comparisons, semantic role checks and manual usability review |
| Token export | CSS, grouped JSON, typed token JSON subset, portable editable project backups, and Figma JSON |
| Component code | Live preview, standalone HTML, reusable React JSX and scoped CSS |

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
npm test
```

The calculation suite covers hex normalization, WCAG text contrast, RGB and OKLCH transforms, palettes, typography and spacing, semantic themes, grids, CSS and JSON exports, and project backup/import.

## Token formats

- **CSS:** primitive and semantic custom properties with a light default and `[data-theme="dark"]` overrides.
- **Grouped JSON:** palettes, type, spacing, radius, shadow, responsive grid settings, and both semantic themes.
- **Typed token JSON:** a limited typed representation of colors, dimensions and font weights; adapt it to your preferred token pipeline.
- **Figma JSON:** import local variables and optional text styles with the [Figma plugin](figma-plugin/README.md).
- **Project backup:** a versioned editable project file for moving between browsers.

Projects and display preferences use browser local storage. Export backups before clearing browser data or switching devices; there is no automatic cloud sync.

## Figma and component exports

- **Figma:** follow the [plugin installation guide](figma-plugin/README.md). Import the exported JSON into a Figma Design file as local variables and optional text styles. Each import creates a new snapshot.
- **Component code:** choose Button, Input, Card, Badge, Alert or all. Download a self-contained HTML demo, or a React JSX module and its accompanying CSS. Render React components inside a `.dk-root` container and set `data-theme="light"` or `data-theme="dark"`. Review and extend these starter components before production use.

## Limitations and scope

The palette uses OKLCH interpolation with sRGB gamut reduction and preserves the user-selected color at step 500. Extreme source colors can produce closely spaced shades. Contrast checks apply to opaque solid text/background pairs only; they do not certify WCAG conformance. Component previews and exported HTML/React are starter specimens, not a production-ready UI framework. The UX checklist is manual. The typed export is not a full interchange specification implementation. The application has no account-based synchronization. Figma integration is a manual JSON import via a local development plugin; it is not live sync or a published Community plugin.

## Development

See [CONTRIBUTING.md](CONTRIBUTING.md), [CHANGELOG.md](CHANGELOG.md) and the [issues tracker](https://github.com/chandrasekarap/designkit-os/issues).

Roadmap: richer component states, semantic references and token aliases, additional export plugins, deeper keyboard and screen-reader review, and user-driven improvements.

Created as an independent project by Chandra Sekar. No employer or client designs or data are used.

## License

[MIT](LICENSE).

### Browser smoke tests

The optional development-only Playwright suite exercises navigation, project persistence, color and semantic editing, component previews, grid settings, exports, imports, and page-level overflow across eight mobile-sized screens.

```sh
npm install --no-package-lock
npx playwright install chromium
npm run test:browser
```

The static application itself has no runtime dependencies.
