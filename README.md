# GhostMark

A Chrome extension that helps you remember important names and keywords by highlighting them across every website you visit.

## Features

- Add names or keywords to your personal highlight list
- Automatically highlights matches on any website (red background)
- Case-insensitive substring matching
- Works on dynamic content (SPAs, React, Vue, etc.)
- Syncs across devices via Chrome sync storage

## Installation (Development)

1. Build the extension:
   ```bash
   npm run build
   ```

2. Load in Chrome:
   - Open `chrome://extensions`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `dist` folder

## Usage

1. Click the GhostMark icon in your Chrome toolbar
2. Enter a name or company in the input field
3. Click "Add" or press Enter
4. Browse any website - matches will be highlighted in red
5. Remove names by clicking the X next to each entry

## Project Structure

```
ghostmark/
├── src/
│   ├── manifest.json      # Extension manifest (v3)
│   ├── popup/             # Extension popup UI
│   ├── content/           # Content script (highlighting logic)
│   ├── background/        # Service worker
│   └── icons/             # Extension icons
├── dist/                  # Built extension (load this in Chrome)
├── scripts/
│   ├── build.js           # Build script
│   └── generate-icons.js  # Icon generator
└── package.json
```

## Development

To rebuild after making changes:
```bash
npm run build
```

Then reload the extension in `chrome://extensions`.
