# AgriConnect Design System (Mobile-First, Farmer-Friendly)

## Visual Rules
- NO purple/blue gradients, NO glassmorphism, NO neon, NO dark mode.
- High contrast for outdoor sunlight readability.
- Crisp 1px borders instead of heavy drop shadows.

## Color Palette
- Background: `#FAF9F6` (warm off-white)
- Card Surface: `#FFFFFF`
- Primary Brand: `#1B5E20` (deep agricultural green)
- Primary Hover/Dark: `#144517`
- Accent / Alerts / Trends: `#D97706` (harvest amber)
- Positive Price Change: `#15803D` (green-700)
- Negative Price Change: `#B91C1C` (red-700)
- Text Primary: `#1F2937` (dark slate)
- Text Muted: `#6B7280`
- Borders: `#E5E7EB`

## Typography & Touch Targets
- Fonts: `Inter` + `Noto Sans Telugu` (via `next/font/google`)
- Minimum body text: `15px`
- Minimum tap target height for buttons/tabs: `48px`
- Numbers (prices, quintals) must use bold, tabular numerals (`tabular-nums`).

## Navigation Shell
- Mobile (`< md`): Fixed **bottom navigation bar** with 4 tabs (`Home`, `Forecast`, `Sell`, `Ask AI`), icon + short label.
- Desktop (`>= md`): Clean top header bar with the same 4 tabs (centered mobile-friendly container `max-w-5xl`).
- Language toggle pill (`EN | తెలుగు`) always visible in the top-right header.