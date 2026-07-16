# CHANGELOG

## v1.0.0 — Initial Release

### Layout & Design
- Full dark-mode glassmorphism aesthetic inspired by Safari on macOS
- Backdrop-filter blur on all glass surfaces (search bar, cards, panels, modals)
- Apple-like spacing, rounded corners, and typography using system font stack
- Fluid CSS animations (fade-up intro, spring card entrance, modal scale, context menu pop)
- Fully responsive (mobile breakpoints at 600px width and 600px height)

### Clock
- Large weight-200 clock, always visible
- Seconds-aligned interval (no drift)
- Long date format: "Wednesday, July 16"

### Search
- Glassmorphism search bar with search icon and engine badge
- Press Enter or submit form to search
- URL detection — navigates directly if input looks like a URL
- Press `/` to focus search (when not typing elsewhere)
- Press `Ctrl+K` / `Cmd+K` to focus search
- Press `Escape` to blur and clear search input

### Favorites
- Grid layout with glassmorphism cards
- Automatic favicon via Google Favicon API (sz=64)
- Fallback SVG globe icon on favicon load error
- Click card to navigate
- Right-click (or long-press on touch) opens context menu
- Keyboard-accessible (Tab + Enter)

### Add Website
- "Add Favorite" button below grid
- Modal dialog with URL + Name fields
- Auto-fills Name from domain when URL field blurs
- URL auto-prefixes `https://` if missing
- Inline validation with red border flash on empty submit

### Rename / Delete
- Context menu with: Open, Open in New Tab, Rename, Delete
- Rename opens modal pre-filled with current name
- Delete animates card out then re-renders

### Drag & Drop
- HTML5 native drag-and-drop
- Visual feedback: source card fades, target card highlights in accent color
- Order persisted to localStorage immediately on drop

### Persistence
- All data in localStorage under key `safari-home`
- Survives page refresh, browser restart
- Persists: favorites (title, url, favicon, order), wallpaper choice, custom wallpaper (base64), blur level, accent color, search engine

### Settings Panel
- Slides in from right with overlay backdrop
- Wallpaper picker: 6 gradient presets with thumbnail preview
- Custom wallpaper upload (any image format)
- Blur slider: 0–100%, live preview
- Accent color: 8 swatches, applied to CSS `--accent` variable site-wide
- Search engine: Google / Bing / DuckDuckGo
- Export: downloads JSON backup file with date-stamped filename
- Import: picks a JSON file and restores all data
- Reset: confirmation dialog, resets to defaults

### Wallpapers (6 presets)
1. Deep Space — dark blue/purple gradient
2. Aurora — dark green/blue/purple tricolor
3. Dusk — dark red/maroon warm gradient
4. Midnight — near-black subtle gradient
5. Ocean — dark navy/teal gradient
6. Forest — dark green gradient
