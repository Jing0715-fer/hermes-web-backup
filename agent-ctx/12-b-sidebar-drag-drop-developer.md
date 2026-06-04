# Task ID: 12-b - Sidebar Drag-Drop Feature Developer

## Task Summary
Add drag-and-drop sidebar panel reordering using native HTML5 drag-and-drop API.

## Files Modified

### 1. `src/lib/store.ts`
- Added `persist` middleware from `zustand/middleware`
- Added `DEFAULT_SIDEBAR_ORDER` constant export (11 panel types in default order)
- Added `sidebarOrder: PanelType[]` state
- Added `setSidebarOrder: (order: PanelType[]) => void` action
- Wrapped store with `persist()` middleware, persisting only `sidebarOrder` to localStorage under key `hermes-store`
- Fixed indentation consistency within persist callback

### 2. `src/components/hermes/sidebar.tsx`
- Complete rewrite of the sidebar component
- Replaced static `navItems` array with `NAV_ITEM_MAP` Record for dynamic order lookup
- Added `DraggableNavItem` sub-component for desktop sidebar drag-and-drop buttons
- Implemented native HTML5 drag-and-drop handlers:
  - `onDragStart`: Sets drag data and draggedIndex state
  - `onDragOver`: Prevents default, sets dropEffect
  - `onDragEnter`: Sets dragOverIndex for visual feedback
  - `onDragLeave`: Clears dragOverIndex
  - `onDrop`: Reorders sidebarOrder array, clears drag state
  - `onDragEnd`: Clears all drag state
- Visual feedback:
  - Dragged item: `opacity-50 scale-95 border-dashed border-hermes-gold/60`
  - Drop target: `border-t-2 border-t-[#FFD700]` gold top line + absolute positioned gold indicator
  - Smooth transitions: `transition-all duration-200`
- Drag handle: GripVertical icon appears on hover in expanded mode
- Reset Order button: Shows when sidebarOrder differs from default (with RotateCcw icon)
- Both Mobile and Desktop sidebars support drag-and-drop
- Added imports: GripVertical, RotateCcw from lucide-react

### 3. `src/app/page.tsx`
- Added `sidebarOrder` from store destructuring
- Added `getOrderedPanelLabels()` helper function that respects sidebarOrder
- Panel label now uses `orderedLabels[activePanel]` instead of static `PANEL_LABELS[activePanel]`

## Lint Results
- All 3 modified files pass lint with zero errors
- Pre-existing lint errors in `pwa-register.tsx` and `files-panel.tsx` are unrelated

## Dev Server
- Compiles successfully, no runtime errors
