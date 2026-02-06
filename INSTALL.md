# Installation Guide

## Chrome Installation

1. Open Chrome browser
2. Go to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked"
5. Select the `ExtensionHack` folder
6. The extension will appear in your extensions list

## Firefox Installation

1. First, switch to Firefox manifest:
   - Copy `manifest_firefox.json` to `manifest.json` (overwrite the existing one)
2. Open Firefox browser
3. Go to `about:debugging`
4. Click "This Firefox"
5. Click "Load Temporary Add-on"
6. Navigate to the `ExtensionHack` folder and select any file
7. The extension will be loaded temporarily

## Adding Icons (Optional)

Replace the placeholder files in the `icons/` folder with actual PNG images:
- `icon16.png` (16x16 pixels)
- `icon48.png` (48x48 pixels)
- `icon128.png` (128x128 pixels)

## Testing the Extension

1. Navigate to any website with forms (e.g., login pages)
2. Click the extension icon in the browser toolbar
3. Click "Extract Forms"
4. Select a form and choose a command template
5. Copy the generated command to clipboard

## Troubleshooting

- If the extension doesn't load, check the browser console for errors
- Make sure all required files are in the correct locations
- Verify that the manifest.json file is valid JSON
- For Firefox, remember to use the Firefox-specific manifest file
