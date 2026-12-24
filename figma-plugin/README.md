# DesignKit OS – Figma Token Importer

A development plugin for Figma Design. It converts DesignKit OS Figma JSON into local editable variables and optional text styles.

## Install the local plugin

Requires the Figma desktop app and edit permission in a Figma Design file.

1. Clone or download this repository from GitHub.
2. Open a Figma Design file in the desktop app. In the Plugins menu, choose Development → New plugin, name it **DesignKit OS – Token Importer**, and create a plugin with a custom UI.
3. Open the plugin folder Figma created on your computer. Copy this folder's `code.js` and `ui.html` into that folder.
4. In its generated `manifest.json`, preserve the Figma-generated `id`. Set `main` to `code.js`, `ui` to `ui.html`, `editorType` to `["figma"]`, `documentAccess` to `"dynamic-page"`, and `networkAccess` to `{"allowedDomains":["none"]}`. Compare with `manifest.example.json`; do not use its placeholder ID.
5. In your Figma file, run the development plugin by name. If it is not listed, use Plugins → Development → Import plugin from manifest and select your edited manifest.

## Import tokens

1. Open [DesignKit OS](https://chandrasekarap.github.io/designkit-os/#export).
2. In **Token export**, select **Figma JSON**, then **Copy**.
3. Paste the JSON into the running plugin. Keep typography checked to create text styles.
4. Press **Import tokens**. View the generated local variable collections and local text styles in Figma.

Each successful import creates 117 variables: 55 primitive colors, 20 semantic colors (separate Light and Dark collections), 42 numeric values (type, spacing, radius and grid settings). Separate collections avoid requiring multiple modes, but do not provide Figma's automatic mode-switching feature. Numeric grid tokens are not actual Figma layout-grid styles. Text styles use eight size stops, 150% line height and an available Regular font from the chosen family category; if none is available, only variables are created. Import twice to create distinct snapshots. It does not overwrite other variables or styles.

The plugin does not access the network, does not sync automatically, and does not modify canvas layers. No API key is required. Figma plan limits, permissions and font availability still apply. Unit tests simulate the Figma API; installation and actual import need verification in Figma Desktop.

## License

MIT. See the root LICENSE.
