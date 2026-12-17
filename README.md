# CineMart — TV Show & Movie Tracker

> **A privacy-focused React 18 & TypeScript PWA with Apple iOS aesthetics that tracks TV episodes and movies in real time using open web APIs and client-side IndexedDB storage.**

**Live App:** [https://cinemart-nu.vercel.app/](https://cinemart-nu.vercel.app/)

CineMart helps you track every TV series and film you watch—surfacing what is ready to watch right now, what is airing tonight and upcoming, and detailed watch-time analytics down to individual shows—with **no account required** and **zero API key setup**.

---

## Features

- **Up Next (Ready Now) Queue**
  - Automatically surfaces the next unwatched aired episode for every show you are watching, plus unwatched movies in your watchlist.
  - One-tap **Mark Watched** button with `canvas-confetti` feedback that advances your queue immediately.
- **Unified TV Shows & Movies Support**
  - Header segmented switcher (**All** · **Shows** · **Movies**) with live library counters.
  - Powered out-of-the-box by zero-key, CORS-enabled public APIs: **[TVMaze](https://www.tvmaze.com/api)** for TV series/episodes and **[Cinemeta](https://v3-cinemeta.strem.io)** for movie search, trending films, posters, backdrops, directors, and cast—plus a local curated fallback and **Add Custom Title** modal.
- **Upcoming & Tonight Schedule**
  - Chronological schedule and live countdown badges for episodes airing tonight and in the coming weeks.
- **Episode-Level Detail Modal**
  - Season-by-season episode guides, progress tracking, star ratings, cast/director rosters, and quick catch-up actions.
- **Watch-Time Stats & Chronological Diary**
  - Total watch time calculated from exact episode and movie runtimes (Days, Hours, Minutes).
  - **Watch Time by Show**: Ranked per-title breakdown with completion percentages, share of total watch time, and sorting by Most Time, Episodes, `% Complete`, or `A-Z`.
  - Top genres distribution and chronological **Watch Diary**.
- **Data Freedom & Privacy**
  - 100% client-side storage via **IndexedDB** (`idb-keyval`) with `localStorage` fallback.
  - Import watch history from **TV Time CSV** exports, export/restore full **JSON backups**, and optionally configure a personal TMDB API key in Settings.
- **Apple iOS-Inspired UI & PWA**
  - Frosted-glass navigation bar, Dark/Light mode toggle, mobile bottom tab bar with safe-area support, and installable offline PWA manifest & service worker.

---

## Tech Stack

| Category | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Vite 6 |
| **Styling & Icons** | Tailwind CSS, `lucide-react`, `clsx`, `tailwind-merge` |
| **Storage & Offline** | IndexedDB (`idb-keyval`), `localStorage`, Service Worker + Web App Manifest |
| **Open APIs** | TVMaze API (TV Shows & Schedules), Cinemeta API (Movies) |
| **Build & Deploy** | Rollup manual chunk splitting, Vercel, Netlify, Cloudflare Pages, GitHub Pages, Docker + Nginx |

---

## Getting Started

### Prerequisites
- **Node.js** 18+ (Node 20 recommended) and **npm**

### Local Development
```bash
# Install dependencies
npm install

# Start the development server (http://localhost:3000)
npm run dev
```

### Production Build & Preview
```bash
# Type-check and build optimized production bundle into dist/
npm run build

# Preview the production build locally
npm run preview
```

### Keyboard Shortcuts
| Key | Action |
|---|---|
| `/` | Jump to **Discover & Search** |
| `1` | Switch to **Up Next** |
| `2` | Switch to **Upcoming** |
| `3` | Switch to **Library** |
| `4` | Switch to **Discover** |
| `5` | Switch to **Stats & Diary** |

---

## How Local Storage & Stats Work (No Login Required)

CineMart stores all user data directly in your browser—scoped to the site origin (e.g., `https://cinemart-nu.vercel.app`)—using dual-layer persistence:

1. **IndexedDB (Primary)** via `idb-keyval` and **LocalStorage (Fallback)** under the keys `cinemart_library`, `cinemart_diary`, and `cinemart_settings`.
2. **Real-Time Computed Stats**: Watch stats are not stored as separate static counters; they are dynamically derived on load from your saved `library` (`watchedEpisodes`) and episode/movie runtimes, ensuring counts, percentages, and per-show watch times always stay consistent.
3. **Portability**: Because browser storage is tied to a specific device and browser profile (and cleared if site data is wiped), **Settings & Data** includes one-click **Backup to JSON** (`cinemart-backup-YYYY-MM-DD.json`) and **Restore JSON** so you can move your library between devices anytime.

---

## Deployment

CineMart is a pure client-side static web app with pre-configured deployment assets for major hosting platforms:

- **Vercel**: [`vercel.json`](vercel.json)
- **Netlify & Cloudflare Pages**: [`public/_redirects`](public/_redirects) & [`public/_headers`](public/_headers)
- **GitHub Pages**: [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)
- **Docker / Nginx**: [`Dockerfile`](Dockerfile) & [`nginx.conf`](nginx.conf)

See [`DEPLOYMENT.md`](DEPLOYMENT.md) for step-by-step deployment instructions.

---

## Project Structure

```text
├── public/
│   ├── manifest.json          # PWA manifest
│   ├── sw.js                  # Service worker for offline caching
│   ├── _redirects             # SPA routing for Netlify / Cloudflare Pages
│   └── _headers               # Security & asset cache headers
├── src/
│   ├── components/
│   │   ├── Library/           # Filterable TV & Movie library view
│   │   ├── Search/            # Unified TVMaze + Cinemeta search & custom title modal
│   │   ├── Settings/          # Theme, CSV/JSON import/export, data sources
│   │   ├── ShowDetail/        # Episode guide, movie details, cast & ratings modal
│   │   ├── Stats/             # Total & per-show watch-time analytics & diary
│   │   ├── Upcoming/          # Upcoming & Tonight air-date schedule
│   │   ├── UpNext/            # Ready Now queue & episode/movie cards
│   │   ├── BottomTabBar.tsx   # Mobile iOS-style bottom navigation
│   │   └── Navbar.tsx         # Desktop/tablet header & media filter switcher
│   ├── context/AppContext.tsx # Global library, diary, queue & stats state
│   ├── services/              # TVMaze/Cinemeta API, storage, CSV/JSON importers
│   └── types/index.ts         # TypeScript domain models
├── DEPLOYMENT.md
├── Dockerfile
├── nginx.conf
├── vercel.json
└── vite.config.ts
```
