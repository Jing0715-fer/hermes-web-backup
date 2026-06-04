# Task 12-c: Visual Style Polisher

## Summary
Polished visual styling based on VLM QA findings for Chat panel (7/10), Files panel (7/10), and Light theme (7/10).

## Files Modified

### 1. src/components/hermes/chat-panel.tsx (8 changes)
- **Gradient message separator**: Replaced `border-b border-hermes-border/20` with absolute-positioned 2px gradient divider (`from-transparent via-hermes-border/30 to-transparent`)
- **Input area enhancement**: Gradient separator above input (`from-transparent via-hermes-border to-transparent`), background `bg-hermes-sidebar/50`, input focus gold glow `focus:shadow-[0_0_12px_rgba(255,215,0,0.12)]`
- **Tool activity cards**: Added `border-l-[3px] border-l-hermes-teal` + `bg-gradient-to-r from-hermes-teal/5 to-transparent`
- **AI messages**: Added `border-l-2 border-l-hermes-gold/30 pl-3` for visual anchoring
- **User messages**: Changed to `bg-gradient-to-br from-hermes-surface to-hermes-surface/80` + `shadow-sm shadow-black/10`
- **Timestamp styling**: `text-[10px] text-muted-foreground` → `text-[11px] text-muted-foreground/70`
- **Message action buttons**: `hover:bg-hermes-surface/80` + `active:scale-95`
- **Empty state chips**: Added `hover:shadow-[0_0_8px_rgba(255,215,0,0.15)]`

### 2. src/components/hermes/files-panel.tsx (4 changes)
- **Folder icons**: `w-4 h-4` → `w-5 h-5` with `drop-shadow-[0_0_4px_rgba(255,215,0,0.3)]`
- **Row hover**: Added `hover:border-l-2 hover:border-l-hermes-gold/30`
- **Selected file highlight**: `bg-hermes-gold/10 + border-l-2 border-l-hermes-gold`
- **Better spacing**: `py-1.5` → `py-2` for tree view and search results

### 3. src/app/globals.css (14 new Light theme rules)
- `.light button { color: #1c2128; }` - Button text contrast
- `.light [data-state="checked"]` - Toggle switch with dark gold background
- `.light [role="tab"][data-state="active"]` - Active tab with 2px bottom border
- `.light h2, .light h3 { color: #1c2128; }` - Section header contrast
- Various border-left, drop-shadow, glow, and gradient overrides for light theme

## Lint Status
All modified files pass lint (pre-existing pwa-register.tsx error unrelated to changes).
