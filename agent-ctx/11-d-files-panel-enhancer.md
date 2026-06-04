# Task 11-d: Files Panel Enhancer

## Summary
Major enhancement of the Files Panel from VLM QA score 6/10 to a significantly higher target.

## Changes Made

### File: `src/components/hermes/files-panel.tsx` — Full Rewrite

1. **Sort Options**: Expanded from 3 to 7 sort options:
   - Name (A–Z), Name (Z–A), Size (Largest/Smallest), Date Modified (Newest/Oldest), Type (by extension)
   - Uses `SortOption` type with `SORT_LABELS` map for display

2. **File Type Icons**: Different Lucide icons per file extension:
   - `.tsx/.jsx` → FileCode (teal), `.ts/.js` → FileCode (blue-400)
   - `.json` → Braces (yellow-400), `.md` → FileText (white)
   - `.css/.scss` → Paintbrush (purple-400), `.svg/.png/.jpg` → Image (green-400)
   - `.prisma` → Database (orange-400), `.env` → File (warning)
   - Folders → Folder/FolderOpen (hermes-gold), Default → File (muted-foreground)
   - Extension badges with matching colors in search results

3. **File Size Display**: `formatFileSize()` helper with KB/MB/B formatting

4. **File Actions Row**: Hover-revealed buttons on each file:
   - Copy Path (Copy icon + clipboard + toast)
   - Download (Download icon + blob download)
   - Delete (Trash2 icon + AlertDialog confirmation)
   - Tooltips on all action buttons

5. **Breadcrumb Navigation**: Clickable path segments with Home icon + ChevronRight separators

6. **New File/Folder Buttons**: Separate "New File" and "New Folder" buttons with AlertDialog creation dialogs

7. **Upload Button**: Real file picker via hidden `<input type="file" multiple>`, files added to tree with toast

8. **Better Visual Design**:
   - `hover:bg-hermes-surface/50` on file rows
   - `bg-hermes-gold/10 border-hermes-bronze/30` selected highlight
   - `cursor-pointer` on all rows
   - Consistent `w-4 h-4` icon sizes
   - Clock icon + relative time display
   - Folder child count badges
   - Breadcrumb area shows folder/file count + total size
   - Search clear button (X icon)
   - Refresh button resets tree + path
   - `hover-lift press-effect` on action buttons
   - Empty state with "Clear Search" button

## Lint Status
✅ `bun run lint` passes with no errors

## Dev Server
✅ Compiled successfully
