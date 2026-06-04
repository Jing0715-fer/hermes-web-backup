# Task 11-c: Panel Visual Fixer

## Summary
Fixed visual issues across all Hermes panel components based on VLM QA findings. Primary focus was on text contrast, size, hover effects, and badge visibility.

## Files Modified
1. `src/components/hermes/sessions-panel.tsx` - Eliminated `#8b949e` dim gray color, replaced with `text-muted-foreground`
2. `src/components/hermes/skills-panel.tsx` - Added pb-2 to Recently Updated scroll, improved Installed badge contrast
3. `src/components/hermes/cron-panel.tsx` - Upgraded 7 instances of text-[10px] to text-[11px] for stat labels and badges
4. `src/components/hermes/memory-panel.tsx` - Upgraded 6 instances of text-[10px] to text-[11px], fixed broken Zap JSX
5. `src/components/hermes/agents-panel.tsx` - Enhanced hover:bg on Terminate/Restart buttons (10→20 opacity), upgraded quick stats text size
6. `src/components/hermes/messaging-panel.tsx` - Upgraded 9 text-[10px]→text-[11px], improved Details button contrast
7. `src/components/hermes/profiles-panel.tsx` - Added overflow-hidden to profile cards
8. `src/components/hermes/settings-panel.tsx` - Reset button hover:text-hermes-error, Connected badge font-medium, text size upgrades

## Key Changes
- **Eliminated `#8b949e`**: This dim gray color was too low contrast. Replaced with `text-muted-foreground` which is now #9ca3af (brighter).
- **Text minimum size**: Stat labels upgraded from 10px to 11px minimum for better readability.
- **Hover effects**: Terminate/Restart buttons now have stronger hover backgrounds (20% opacity vs 10%).
- **Badge contrast**: "Connected" badge now has font-medium, "Installed" badge has better bg contrast.
- **Card overflow**: Profile cards now have overflow-hidden to prevent content spill.

## Lint Status
All changes pass `bun run lint` with zero errors.
