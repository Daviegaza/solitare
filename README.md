# Solitaire Royale 🃏

A premium, mobile-first Solitaire game built with React, TypeScript, and Vite.

## Features

- **Classic Klondike Solitaire** — Draw One and Draw Three modes
- **8 Game Modes** — Classic, Daily Challenge, Time Trial, Relax, Vegas, Journey, and more
- **Full Touch & Mouse Support** — Tap-to-move, drag-and-drop, double-tap auto-foundation
- **Hint System** — Intelligent hints prioritizing revealing face-down cards
- **Auto-Complete** — Automatically finishes solved game states
- **Undo System** — Full move history with reliable state restoration
- **Daily Challenges** — Seeded deterministic deals, same puzzle for everyone
- **Journey Mode** — 7 themed regions with 70+ levels
- **Missions & Achievements** — Daily, weekly, career missions with rewards
- **Theme Shop** — 12 table themes, 12 card backs, customizable card faces
- **Player Progression** — XP, levels, coins, gems, win streaks
- **Statistics** — Full win/loss tracking, best times, move counts
- **Offline-First** — All data persisted in localStorage, no backend required
- **Responsive** — Works on phones, tablets, and desktop
- **Accessibility** — Large print, high contrast, reduced motion, keyboard shortcuts
- **Sound & Haptics** — Web Audio API tones, vibration feedback
- **Dark Premium Aesthetic** — Rich felt backgrounds, gold accents, smooth animations

## Tech Stack

- **React 18** with TypeScript
- **Vite 6** for build tooling
- **Zustand** for state management
- **React Router v6** for routing
- **Framer Motion** for animations
- **Lucide React** for icons
- **CSS Modules** for scoped styling
- **Vitest** for testing
- **LocalStorage** for persistence

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | TypeScript check + production build |
| `npm run preview` | Preview production build |
| `npm test` | Run all tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run lint` | Lint the codebase |

## Project Structure

```
src/
├── assets/           # Audio, card backs, backgrounds
├── components/
│   ├── cards/        # PlayingCard component
│   ├── common/       # BottomNav, shared UI
│   ├── game/         # SolitaireBoard, GameToolbar
│   └── modals/       # PauseModal, WinModal
├── constants/        # Game constants, scoring values
├── data/             # Mock content, shop items
├── engine/
│   ├── deck/         # Card creation, shuffling
│   ├── deal/         # Game dealing
│   ├── rules/        # Move validation
│   ├── moves/        # Move execution, undo
│   ├── hints/        # Hint generation
│   ├── scoring/      # Score calculation
│   ├── autocomplete/ # Auto-complete logic
│   └── persistence/  # Save/load games
├── hooks/            # React hooks
├── pages/            # All application pages
├── services/         # Audio, daily challenges
├── store/            # Zustand stores
├── styles/           # Global CSS
├── test/             # Vitest tests
├── types/            # TypeScript types
├── utils/            # Utility functions
├── App.tsx           # Root component with routing
└── main.tsx          # Entry point
```

## Game Rules

### Tableau
- 7 columns, column N gets N cards
- Only top card of each column starts face-up
- Cards arranged descending, alternating red/black
- Only Kings (or sequences starting with King) can move to empty columns

### Foundations
- 4 piles, one per suit
- Start with Ace, build up to King
- Same suit enforced

### Stock & Waste
- **Draw One**: Draw 1 card at a time
- **Draw Three**: Draw 3 cards, only top playable
- Stock recycles waste when empty (configurable pass limit)

### Winning
All 52 cards in foundations → You win!

## Controls

| Action | Touch | Mouse | Keyboard |
|--------|-------|-------|----------|
| Select card | Tap | Click | — |
| Move card | Tap destination | Click destination | — |
| Drag | Drag | Drag | — |
| Auto-foundation | Double-tap | Double-click | — |
| Draw stock | Tap stock | Click stock | — |
| Undo | Button | Button | U |
| Hint | Button | Button | H |
| Auto-complete | Button | Button | A |
| Pause | Button | Button | Esc / P |

## Scoring

Standard scoring:
- Waste → Tableau: +5
- Waste → Foundation: +10
- Tableau → Foundation: +10
- Reveal face-down: +5
- Foundation → Tableau: −15
- Completion bonus: +100
- No-hint bonus: +50
- No-undo bonus: +25
- Draw Three multiplier: ×1.5

## Persistence

All data stored in localStorage:
- Player profile & stats
- Game settings
- Game state (resume unfinished games)
- Inventory (themes, card backs)
- Achievements, missions
- Journey progress
- Daily challenge history

## Adding Content

### Adding a Theme
Edit `src/data/shop.ts` — add to the `THEMES` array with preview colors.

### Adding a Card Back
Edit `src/data/shop.ts` — add to the `CARD_BACKS` array.

### Adding Journey Levels
Edit `src/data/content.ts` — modify `JOURNEY_REGIONS`.

### Replacing Mock Services
All stores use Zustand with localStorage persistence. To add a backend:
1. Create API service modules
2. Add fetch calls in store actions
3. Replace `saveToStorage`/`loadFromStorage` with API calls
4. Keep localStorage as offline fallback

## Limitations

- **Frontend-only**: No real server, authentication, or multiplayer
- **No real money**: All currencies are fictional in-game points
- **No verified solvable deals**: Winning Deal mode uses random deals (not guaranteed solvable)
- **Web Audio tones**: No real audio files, generated tones only
- **Mock leaderboards**: Not connected to real players

## Future Improvements

- Verified solvable deal database
- Real audio assets
- Cloud sync for profiles
- Social features (friend challenges)
- More card game variants (Spider, FreeCell, Pyramid)
- Native mobile app via Capacitor/Tauri
- Accessibility audit and improvements
- Performance profiling for low-end devices
- E2E testing with Playwright

---

Built with ❤️ using React, TypeScript, and Vite.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
# solitare
