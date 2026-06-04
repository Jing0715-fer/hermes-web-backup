# Task 11-a: Global CSS & Light Theme Fixer

## Summary
Fixed global CSS issues and comprehensive light theme problems across the Hermes Desktop web application.

## Changes Made

### 1. Dark Theme Scrollbar Visibility (Improved)
- Custom scrollbar width: 5px → 6px (more visible)
- Custom scrollbar track: transparent → `rgba(30, 35, 42, 0.3)` (subtle visible track)
- Custom scrollbar thumb: `rgba(48, 54, 61, 0.6)` → `rgba(100, 110, 120, 0.5)` (brighter)
- Custom scrollbar thumb hover: `rgba(72, 79, 88, 0.8)` → `rgba(130, 140, 150, 0.7)` (brighter)
- Global scrollbar thumb: `rgba(48, 54, 61, 0.5)` → `rgba(100, 110, 120, 0.4)` (brighter)
- Global scrollbar thumb hover: `rgba(72, 79, 88, 0.7)` → `rgba(130, 140, 150, 0.6)` (brighter)

### 2. Light Theme Scrollbar Styling (New)
- `.light ::-webkit-scrollbar-thumb`: `rgba(0, 0, 0, 0.15)` (dark thumb on light bg)
- `.light ::-webkit-scrollbar-thumb:hover`: `rgba(0, 0, 0, 0.25)`
- `.light ::-webkit-scrollbar-track`: `rgba(0, 0, 0, 0.03)` (subtle track)
- `.light .custom-scrollbar::-webkit-scrollbar-thumb`: `rgba(0, 0, 0, 0.2)`
- `.light .custom-scrollbar::-webkit-scrollbar-thumb:hover`: `rgba(0, 0, 0, 0.3)`
- `.light .custom-scrollbar::-webkit-scrollbar-track`: `rgba(0, 0, 0, 0.05)`

### 3. Comprehensive Light Theme Overrides (New)
Added 18 new light theme CSS rules:
- `.light .text-hermes-bg { color: #f8f9fa; }`
- `.light .border-hermes-gold { border-color: #b8860b; }`
- `.light .border-hermes-gold/30 { border-color: rgba(184, 134, 11, 0.3); }`
- `.light .border-hermes-success/30 { border-color: rgba(26, 127, 55, 0.3); }`
- `.light .border-hermes-error/30 { border-color: rgba(207, 34, 46, 0.3); }`
- `.light .ring-hermes-gold { --tw-ring-color: #b8860b; }`
- `.light .ring-hermes-gold/15 { --tw-ring-color: rgba(184, 134, 11, 0.15); }`
- `.light .ring-hermes-success/10 { --tw-ring-color: rgba(26, 127, 55, 0.1); }`
- `.light .ring-hermes-error/15 { --tw-ring-color: rgba(207, 34, 46, 0.15); }`
- `.light .bg-hermes-gold { background-color: #b8860b; }`
- `.light .bg-hermes-gold/10 { background-color: rgba(184, 134, 11, 0.1); }`
- `.light .bg-hermes-gold/5 { background-color: rgba(184, 134, 11, 0.05); }`
- `.light .bg-hermes-success/10 { background-color: rgba(26, 127, 55, 0.1); }`
- `.light .bg-hermes-success/5 { background-color: rgba(26, 127, 55, 0.05); }`
- `.light .bg-hermes-error/10 { background-color: rgba(207, 34, 46, 0.1); }`
- `.light .bg-hermes-teal/5 { background-color: rgba(9, 105, 218, 0.05); }`
- `.light .bg-hermes-warning/10 { background-color: rgba(154, 103, 0, 0.1); }`

### 4. Light Theme Hover Effects (New)
- `.light .hover-lift:hover`: Lighter shadow `0 4px 12px rgba(0, 0, 0, 0.08)`
- `.light .hover-glow:hover`: Dark gold border `rgba(184, 134, 11, 0.3)` + subtle glow

### 5. Light Theme Progress Bar (New)
- `.light .memory-progress [data-slot="progress-indicator"]`: Dark gold `#b8860b`

### 6. Light Theme Focus Styles (New)
- `.light textarea:focus, .light input:focus, .light [contenteditable]:focus`: Dark gold focus ring
- `.light *:focus-visible`: Dark gold outline `rgba(184, 134, 11, 0.5)`

### 7. Light Theme Animation Overrides (New)
- `.light .animate-shimmer`: Dark gold shimmer gradient
- `.light .streaming-cursor::after`: Dark gold cursor color
- `.light .pulse-gold`: Disabled animation, static dark gold box-shadow

### 8. Light Theme Command Palette (Enhanced)
- Added `box-shadow: 0 4px 24px rgba(0, 0, 0, 0.1)` to `[cmdk-root]`
- Added `border-bottom: 1px solid #d0d7de` to `[cmdk-input]`
- Added `::placeholder` color `#57606a`
- Added `[cmdk-item][aria-selected="true"]` styling (dark gold bg + text)
- Added `[cmdk-group-heading]` color

### 9. Dark Theme Muted Foreground (Improved)
- `.dark .text-muted-foreground { color: #9ca3af; }` (from `#8b949e`, brighter)

### 10. New Utility CSS Classes
- `.card-base`: Base card style with consistent padding, border, border-radius
- `.badge-base`: Base badge style with consistent sizing and padding
- `.animate-fade-in`: Simple opacity 0→1 transition (0.2s)
- `.animate-scale-in`: Scale 0.95→1 with opacity (0.2s)
- `.animate-slide-up`: translateY(8px)→0 with opacity (0.25s)
- `.interactive-card`: Combines cursor-pointer + hover-lift + hover-glow + press-effect
- `.status-dot-active`: Green pulsing dot
- `.status-dot-idle`: Gray static dot
- `.status-dot-error`: Red pulsing dot
- `.light .status-dot-idle`: Fixed light theme idle dot color
- `.hover-border-glow`: Subtle border glow on hover (with light theme variant)
- `.transition-colors-smooth`: Smooth 0.2s transitions for all color properties
- `.focus-ring-visible`: Gold focus ring with light theme variant

## Files Modified
- `src/app/globals.css` — All CSS changes

## Verification
- `bun run lint` — Passed with no errors
- Dev server compiles successfully
