# DesignKit OS

A lightweight, open-source design-system workspace for designers and developers. No account, API key, framework or build step is required. Inputs are processed locally in the browser; no analytics or network calls are built into the tools.

## Tools in the first version

- **Color palette:** generate 11 RGB tints and shades from a hex color; click a swatch to copy it.
- **Contrast checker:** compare solid foreground and background colors and check WCAG AA/AAA text contrast thresholds.
- **Typography:** generate a modular scale from a base size and ratio.
- **Spacing:** generate a reusable scale from a base spacing unit.
- **UX checklist:** review ten common usability principles manually.
- **Token export:** copy or download color, typography and spacing primitives in grouped JSON or CSS custom properties.

## Quick start

Clone the repository and run a static HTTP server from the project folder:

```sh
git clone https://github.com/chandrasekarap/designkit-os.git
cd designkit-os
python3 -m http.server 8080
```

Open http://localhost:8080. Use an HTTP server rather than opening the HTML file directly because the app uses ES modules.

## Run tests

With Node.js 20 or later:

```sh
node --test core.test.mjs
```

## Limitations

The color scale is a simple RGB interpolation rather than a perceptually uniform scale. The contrast checker evaluates only two opaque colors, not layered imagery, gradients or overall WCAG compliance. The checklist is manual and does not replace user research or accessibility testing. JSON is a simple grouped format, not a full design-token interchange specification. Changes are held in memory until exported.

## Contribute

Feedback, bug reports and contributions are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md). Created as an independent design project by Chandra Sekar. No employer or client designs are used.

## Roadmap

- Perceptual color scales and semantic token aliases
- Grid presets and responsive breakpoints
- Accessible UI component examples
- Optional local saving and import of token files
- Further keyboard, screen reader and mobile testing

## License

[MIT](LICENSE).
