# Safari Home — MEMORY.md

## Current Status

**Completed:** Full implementation — all 10 features built in one pass.
**Currently working on:** Nothing — project complete.
**Remains:** Minor polish, bug fixes if any.

---

## Folder Structure

```
artifacts/safari-home/
├── index.html              # Single page HTML shell (NO React)
├── MEMORY.md               # This file
├── TODO.md
├── CHANGELOG.md
└── src/
    ├── main.js             # App class — entry point, wires all modules
    ├── store.js            # Store class — localStorage persistence
    ├── clock.js            # Clock class — live time/date display
    ├── search.js           # SearchBar class — search + keyboard shortcuts
    ├── favorites.js        # Favorites class — grid, CRUD, drag-and-drop
    ├── settings.js         # Settings class — panel with all controls
    ├── wallpaper.js        # WallpaperManager class — gradient + custom upload
    ├── modal.js            # Modal class — Add Favorite + Rename dialogs
    ├── context-menu.js     # ContextMenu class — right-click menu
    ├── data-manager.js     # DataManager class — export/import/reset
    └── style.css           # All styles (glassmorphism, animations, layout)
```

---

## Architecture

- **Pure HTML + CSS + Vanilla JS** (ES modules via Vite dev server)
- **No React, no frameworks, no npm packages used in the app itself**
- Vite is only used as a dev server/bundler (not React)
- `index.html` references `/src/main.js` as `type="module"`
- All classes are imported as ES modules

### Class Responsibilities

| Class | Responsibility |
|---|---|
| `App` | Boot, wire all modules, global keyboard events |
| `Store` | All localStorage read/write, defaults, normalize URLs |
| `Clock` | Tick every second, update DOM time and date |
| `SearchBar` | Form submit, keyboard shortcuts (/, Ctrl+K, Esc), engine badge |
| `Favorites` | Render grid, add/rename/delete, drag-and-drop reorder |
| `WallpaperManager` | Gradient presets, custom image upload, blur filter |
| `Settings` | Settings panel UI, wallpaper/accent/blur/engine pickers |
| `Modal` | Async promise-based dialog for Add and Rename |
| `ContextMenu` | Positioned right-click menu with action callbacks |
| `DataManager` | JSON export download, JSON import parse, reset |

---

## localStorage Schema

Key: `safari-home`

```json
{
  "favorites": [
    {
      "id": "string (timestamp-random)",
      "title": "string",
      "url": "https://...",
      "favicon": "https://www.google.com/s2/favicons?domain=...&sz=64",
      "order": 0
    }
  ],
  "settings": {
    "wallpaper": "gradient-1 | gradient-2 | gradient-3 | gradient-4 | gradient-5 | gradient-6 | custom",
    "wallpaperCustom": "data:image/...base64... | null",
    "blur": 20,
    "accentColor": "#0a84ff",
    "searchEngine": "google | bing | duckduckgo"
  }
}
```

---

## Wallpaper System

6 gradient presets defined in `wallpaper.js`:
- `gradient-1`: Deep Space (dark blue/purple)
- `gradient-2`: Aurora (dark green/blue/purple)
- `gradient-3`: Dusk (dark red/maroon)
- `gradient-4`: Midnight (near black)
- `gradient-5`: Ocean (dark navy/teal)
- `gradient-6`: Forest (dark green)

Custom wallpaper stored as base64 in localStorage under `wallpaperCustom`.
Blur applied as CSS `filter: blur()` on the wallpaper element (with scale(1.05) to prevent edge bleed).

---

## Favorites System

- Stored as array in localStorage, sorted by `order` field
- Favicons via `https://www.google.com/s2/favicons?domain={domain}&sz=64`
- Fallback to SVG globe icon on 404
- Drag-and-drop: HTML5 native (`dragstart`/`dragover`/`drop`/`dragend`)
- Reorder persisted immediately via `store.reorderFavorites(orderedIds)`

---

## Settings System

- Wallpaper grid: 6 preset thumbnails + upload button
- Blur: 0–100 range slider
- Accent colors: 8 swatches applied to `--accent` CSS variable
- Search engines: Google / Bing / DuckDuckGo toggle buttons
- Data: Export (JSON download), Import (JSON file pick), Reset (with confirm)

---

## Known Limitations

- Wallpaper blur uses CSS filter on the `#wallpaper` element — on some browsers this may affect z-stacking. Works correctly in Chrome/Safari/Firefox.
- Favicons from Google's service require internet access; offline shows fallback globe.
- Custom wallpaper base64 can be large — if localStorage quota exceeded, upload silently fails.
- Search Ctrl+K may conflict with browser DevTools in some configs.

---

## Next Feature to Implement (if continuing)

- Keyboard navigation within favorites grid (arrow keys)
- Favicon cache (to avoid re-fetching on each render)
- Custom favicon upload per favorite
- Time format toggle (12h / 24h)
- Greeting message ("Good morning, ...")

---

## Design Decisions

1. **ES modules via Vite** — The react-vite scaffold was reused with React stripped out; index.html references `src/main.js` directly. Vite serves ES modules natively in development.
2. **Promise-based Modal** — `modal.showAdd()` and `modal.showRename()` return Promises, making the call sites clean async/await without callback hell.
3. **CSS custom properties for accent** — Accent color set on `:root` via `document.documentElement.style.setProperty('--accent', color)` so all elements that reference `var(--accent)` update instantly.
4. **No shadow DOM** — Plain DOM manipulation for maximum simplicity and debuggability.
5. **Google favicon API** — Easiest cross-browser favicon fetching without a backend.
