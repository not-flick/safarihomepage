# MEMORY.md

## Architecture

Three files. No framework. No build step.

| File | Purpose |
|---|---|
| `index.html` | Page structure — wallpaper div, clock, search, favorites grid, settings panel, modal, context menu |
| `style.css` | All styles — glassmorphism dark UI, CSS variables, animations, responsive breakpoints |
| `script.js` | All JavaScript — classes defined in dependency order, plain `<script>` tag, works offline |

## Classes (in script.js, top to bottom)

| Class | Responsibility |
|---|---|
| `Store` | localStorage CRUD — favorites + settings, export/import/reset |
| `Clock` | Live clock ticking every second, aligned to full seconds |
| `Modal` | Promise-based Add/Rename dialog |
| `ContextMenu` | Right-click menu positioned within viewport |
| `SearchBar` | Google/Bing/DuckDuckGo, `/` and `Ctrl+K` shortcuts, URL detection |
| `WallpaperManager` | 6 gradient presets + custom image upload, blur via CSS filter |
| `DataManager` | JSON export download, JSON import parse, full reset |
| `Settings` | Settings panel — builds grids, wires all controls |
| `Favorites` | Renders grid, drag-and-drop reorder, CRUD actions |
| `App` | Entry point — instantiates everything, wires global keyboard events |

## localStorage Schema

Key: `safari-home`

```json
{
  "favorites": [{ "id": "", "title": "", "url": "", "favicon": "", "order": 0 }],
  "settings": {
    "wallpaper": "gradient-1",
    "wallpaperCustom": null,
    "blur": 20,
    "accentColor": "#0a84ff",
    "searchEngine": "google"
  }
}
```

## Wallpaper IDs

`gradient-1` Deep Space · `gradient-2` Aurora · `gradient-3` Dusk · `gradient-4` Midnight · `gradient-5` Ocean · `gradient-6` Forest · `custom` (base64 stored in `wallpaperCustom`)

## Notes

- Favicons via `https://www.google.com/s2/favicons?domain={domain}&sz=64` — requires internet; falls back to SVG globe icon
- `script.js` has no ES module syntax (`import`/`export`) so it works with a plain `<script src="script.js">` tag and by opening `index.html` directly from disk
- Accent colour applied via `document.documentElement.style.setProperty('--accent', color)`
