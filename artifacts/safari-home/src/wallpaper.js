// ─── WallpaperManager ──────────────────────────────────────────
// Manages background wallpapers (gradient presets + custom upload).

export const WALLPAPERS = [
  {
    id: 'gradient-1',
    name: 'Deep Space',
    css: 'linear-gradient(160deg, #04000f 0%, #0d0030 35%, #000d30 65%, #001520 100%)',
  },
  {
    id: 'gradient-2',
    name: 'Aurora',
    css: 'linear-gradient(155deg, #010f07 0%, #002b15 28%, #001835 55%, #15003a 82%, #050010 100%)',
  },
  {
    id: 'gradient-3',
    name: 'Dusk',
    css: 'linear-gradient(160deg, #100005 0%, #380010 30%, #3a0d00 58%, #120400 100%)',
  },
  {
    id: 'gradient-4',
    name: 'Midnight',
    css: 'linear-gradient(160deg, #060607 0%, #10101f 50%, #08080f 100%)',
  },
  {
    id: 'gradient-5',
    name: 'Ocean',
    css: 'linear-gradient(155deg, #000810 0%, #001230 35%, #003050 65%, #00152a 100%)',
  },
  {
    id: 'gradient-6',
    name: 'Forest',
    css: 'linear-gradient(155deg, #010803 0%, #001a08 40%, #003010 70%, #000d04 100%)',
  },
];

export class WallpaperManager {
  constructor(store) {
    this._store = store;
    this._el    = document.getElementById('wallpaper');
  }

  /** Apply the stored wallpaper to the DOM. */
  apply() {
    const id = this._store.getSetting('wallpaper');
    const blur = this._store.getSetting('blur') ?? 0;

    if (id === 'custom') {
      const dataUrl = this._store.getSetting('wallpaperCustom');
      if (dataUrl) {
        this._el.style.background = 'none';
        this._el.style.backgroundImage = `url(${dataUrl})`;
        this._el.style.backgroundSize  = 'cover';
        this._el.style.backgroundPosition = 'center';
      } else {
        // Fall back to default
        this._applyGradient(WALLPAPERS[0]);
      }
    } else {
      const wp = WALLPAPERS.find(w => w.id === id) ?? WALLPAPERS[0];
      this._applyGradient(wp);
    }

    this._applyBlur(blur);
  }

  /** Set a gradient wallpaper by id. */
  setGradient(id) {
    this._store.setSetting('wallpaper', id);
    this.apply();
  }

  /** Set a custom image from a File object. Returns a promise. */
  async setCustomImage(file) {
    const dataUrl = await this._fileToDataUrl(file);
    this._store.setSetting('wallpaper', 'custom');
    this._store.setSetting('wallpaperCustom', dataUrl);
    this.apply();
  }

  /** Set blur amount (0–100). */
  setBlur(amount) {
    this._store.setSetting('blur', amount);
    this._applyBlur(amount);
  }

  /** Return the list of preset wallpapers. */
  getPresets() {
    return WALLPAPERS;
  }

  /** Return the currently active wallpaper id. */
  getActiveId() {
    return this._store.getSetting('wallpaper') ?? 'gradient-1';
  }

  // ── Private ───────────────────────────────────────────────────

  _applyGradient(wp) {
    this._el.style.backgroundImage = 'none';
    this._el.style.background      = wp.css;
  }

  _applyBlur(amount) {
    // Blur is applied as a CSS filter on a pseudo-element via --blur var
    document.documentElement.style.setProperty('--wallpaper-blur', `${amount}px`);
    // We implement blur as a semi-transparent overlay that becomes more opaque
    // (simpler & performant vs. backdrop-filter on the wallpaper itself)
    const opacity = (amount / 100) * 0.45;
    this._el.style.setProperty('--blur-overlay-opacity', opacity.toString());
    // Apply directly as a blurred filter on the wallpaper el if custom image
    if (this._store.getSetting('wallpaper') === 'custom') {
      this._el.style.filter = amount > 0 ? `blur(${amount * 0.25}px)` : 'none';
      this._el.style.transform = amount > 0 ? 'scale(1.05)' : 'scale(1)'; // prevent edge bleed
    } else {
      this._el.style.filter    = 'none';
      this._el.style.transform = 'none';
    }
  }

  _fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload  = e => resolve(e.target.result);
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }
}
