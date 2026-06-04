# Task 11-e: Light Theme Polish Specialist

## Task Summary
Polish the Light Theme implementation to improve VLM QA rating from 7/10 to higher.

## Changes Made to `/home/z/my-project/src/app/globals.css`

### Updated Existing Rules (3 modifications):
1. **`.light .bg-hermes-surface`** — Added `box-shadow: 0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)` for card depth
2. **`.light .bg-hermes-sidebar`** — Added `box-shadow: 1px 0 3px rgba(0,0,0,0.04)` for subtle sidebar shadow
3. **`.light .hover-lift:hover`** — Added `transform: translateY(-2px)` (was missing the transform property)
4. **`.light .hover-glow:hover`** — Border color brightened to `rgba(184,134,11,0.35)` (from 0.3)

### New CSS Rules Added (~50 rules):

#### Card Depth & Shadows:
- `.light .card-base` — White bg + #d0d7de border + subtle shadow
- `.light .shadow-lg` — Softer light theme shadow `0 4px 16px rgba(0,0,0,0.06)`
- `.light .shadow-xl` — Softer light theme shadow `0 8px 24px rgba(0,0,0,0.08)`

#### Form Elements:
- `.light input, .light textarea, .light select` — White bg + #d0d7de border

#### Badges & Tags:
- `.light .badge-base` — Dark gold bg (rgba 0.1) + #b8860b text

#### Active/Selected States:
- `.light .bg-hermes-gold/10` — Softer `rgba(184,134,11,0.08)`
- `.light .bg-hermes-teal/5` — `rgba(9,105,218,0.05)`
- `.light .bg-hermes-success/5` — `rgba(26,127,55,0.05)`
- `.light .bg-hermes-error/10` — Softer `rgba(207,34,46,0.06)`

#### Gradients:
- `.light .from-hermes-gold/20` — `rgba(184,134,11,0.15)`
- `.light .to-hermes-bronze/20` — `rgba(154,103,0,0.15)`

#### Code Blocks:
- `.light pre, .light code` — `#f6f8fa !important` bg + #d0d7de border

#### Dropdown Menus:
- `.light [data-radix-popper-content-inner] > div` — White bg + border + shadow

#### Dialogs/Modals:
- `.light [role="dialog"]` — White bg + border + deeper shadow

#### Tooltips:
- `.light [data-radix-tooltip-content]` — Dark inverted bg (#1c2128) for readability

#### Progress Bars:
- `.light [data-slot="progress-indicator"]` — Dark gold #b8860b
- `.light .memory-progress [data-slot="progress-indicator"]` — Dark gold #b8860b

#### Switch/Toggle:
- `.light [data-state="checked"]` — Dark gold #b8860b

#### Scrollbar (consistency):
- `.light ::-webkit-scrollbar-thumb` — `rgba(0,0,0,0.15)`
- `.light ::-webkit-scrollbar-thumb:hover` — `rgba(0,0,0,0.25)`

#### Panel Color Opacity Overrides (13 new rules):
- `bg-hermes-bg/50`, `bg-hermes-bg/80`
- `bg-hermes-sidebar/30`, `bg-hermes-sidebar/50`
- `bg-hermes-surface/50`, `bg-hermes-surface/80`
- `border-hermes-border/50`
- `border-hermes-teal/30`
- `border-hermes-bronze/30`, `border-hermes-bronze/40`
- `text-hermes-cornsilk/70`, `text-hermes-cornsilk/80`
- `shadow-hermes-gold/20`

## Lint Result
✅ `bun run lint` passed with no errors

## Issues
- Pre-existing `hover-lift` unknown utility class error in dev.log (from `@apply hover-lift` in `.interactive-card`) — not caused by this task
- Could not append to `/home/z/my-project/worklog.md` due to root-owned file permissions
