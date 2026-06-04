# Task 10-c: Agents Panel Visual Fixes

## Summary
Fixed 6 visual issues identified by VLM QA (score 7/10) in the Agents panel.

## Changes Made

### 1. Command Center text too small/faint
- Changed stat labels (Total/Active/Idle/Error) from `text-[10px] text-muted-foreground` to `text-xs text-[#CCCCCC]`
- Font size increased from 10px to 12px, color changed from muted gray to brighter #CCCCCC

### 2. Progress bar colors too dark
- `getResourceBarColor()` now returns hex colors instead of Tailwind classes: `#FF6B6B` (red >=80%), `#FFA500` (orange >=50%), `#4dd0e1` (green <50%)
- `getResourceIndicatorColor()` returns matching hex colors for text
- ResourceBar component uses `style={{ backgroundColor: barColor }}` and `style={{ color: textColor }}` for inline styling
- Bar height increased from `h-1.5` to `h-2`, label text from 10px to 11px, icons from w-3 to w-3.5

### 3. Action Button Consistency
- All three action buttons (Delegate, Terminate, Restart) now have consistent `px-2` (8px padding) and `border border-solid` for consistent border rendering

### 4. Agent status badge text too small
- Status badge in agent card: changed from `text-[10px]` to `text-[11px] border`
- Status badge in detail dialog: same change
- Added explicit `border` class for subtle border

### 5. Agent name should be bolder
- CardTitle: added `font-bold` to agent name
- CardDescription: added `text-muted-foreground/60` to model text for lighter appearance

### 6. Card hover effects not prominent enough
- Updated `globals.css` hover-lift: shadow from `0 6px 16px rgba(0,0,0,0.2)` to `0 8px 20px rgba(0,0,0,0.25)`
- Updated `globals.css` hover-glow: border-color from `rgba(255,215,0,0.3)` to `0.4`, glow from `0 0 8px rgba(255,215,0,0.05)` to `0 0 12px rgba(255,215,0,0.1)`

## Files Modified
- `src/components/hermes/agents-panel.tsx`
- `src/app/globals.css`

## Verification
- Lint: passes clean
- Dev server: compiles successfully, no errors
