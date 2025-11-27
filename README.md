## Styled Text Painter (Figma Plugin)

Change the color of specific font weights (Bold, Semi Bold, Medium, Italic) across any selected text layers in one click—perfect for long paragraphs with mixed emphasis.

### Getting started

1. Open **Figma Desktop** → `Plugins` → `Development` → `New Plugin…`.
2. Choose **"Link existing plugin"** and select this folder.
3. Figma will read `manifest.json` and register the plugin locally.

### Usage

1. Select any text layers (single or multiple, deeply nested is fine).
2. Launch the plugin via `Plugins` → `Development` → `Styled Text Painter`.
3. Pick the target font weight and a new color, then click **Apply**. Only the matching styled ranges are recolored; other fonts, fills, and typography settings stay untouched.

### Files

- `manifest.json` – Plugin manifest pointing to the controller and UI.
- `code.js` – Main plugin logic that scans selections, loads fonts, and recolors styled ranges.
- `ui.html` – Material-inspired inline UI, CSS, and JS (no external bundles required).

There is no build step. Zip the folder or link it directly for development.

