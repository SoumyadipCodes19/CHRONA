# 📅 CHRONA | Intuitive Wall Calendar

**CHRONA** is a premium, high-tactile wall calendar application built with **Next.js 14**, **TypeScript**, **Framer Motion**, and vanilla CSS. It blends the classic aesthetic of a physical wall calendar with advanced digital productivity tools.

---

## ✨ Features

| Feature | Details |
|---|---|
| 🗓️ **Wall Calendar Aesthetic** | Cream paper texture, binder holes, and professional `Outfit` & `Inter` typography. |
| 🖼️ **Seasonal Hero Image** | Adaptive monthly landscape photography with a ref-based failsafe for instant cache loading. |
| 📅 **Intelligent Range Selector** | Drag-to-select range logic with unique start/end pills and a soft-fill visual bridge. |
| 🚀 **Productivity Hub** | Integrated Agenda Drawer with a visual progress bar tracking task completion stats. |
| 🔍 **Search Highlighting** | Real-time fuzzy search with visual term highlighting for instant event locating. |
| 🔊 **Tactile Sound Engine** | Multi-sensory feedback with "Pop," "Tick," and "Swoosh" sounds for all interactions. |
| 📌 **Multi-Note Engine** | Unlimited tasks per day with categorization (Work, Personal, Important) and chronological sorting. |
| 🌙 **Adaptive Themes** | High-contrast Light, Dark, and System (Auto) modes with dynamic CSS variable theming. |
| 🌦️ **Weather Glyphs** | Integrated 7-day forecast data injected directly into the calendar grid. |
| ♿ **Accessible & Robust** | Deterministic SSR formatting to prevent hydration mismatches and full keyboard accessibility. |

---

## 🛠 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Animation**: Framer Motion
- **Icons**: Lucide React
- **Styling**: Vanilla CSS (Custom properties / design tokens)
- **Persistance**: LocalStorage (v3 schema)
- **Audio**: Web Audio API

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🎮 Navigation & Keyboard Shortcuts

- `<kbd>Arrow Keys</kbd>`: Navigate between months.
- `<kbd>T</kbd>`: Jump to Today.
- `<kbd>Cmd/Ctrl + K</kbd>`: Open Productivy Hub / Agenda.
- `<kbd>N</kbd>`: Instant focus on the Note input area.
- **Click Month Title**: Enter/Exit Year View.

---

## 📦 Build & Deployment

```bash
# Production Build
npm run build
npm start

# Deploy to Vercel
npx vercel
```

---

## 🛡️ Data Privacy

All data is stored locally in your browser's `localStorage`. No data ever leaves your device unless you manually use the **Export ICS** feature.
