# Muntigunung Studio: UI standards

Studio (`/studio`) is the admin for non-technical staff. Payload's own admin (`/admin`) stays available to admins as "Advanced admin". Both read the same Payload config. Studio is a second front end on the same data, access rules and validation.

These rules are enforced by `npm run check:studio`. Run it before every commit that touches `src/collections`, `src/globals` or `src/studio/modules.ts`.

## 1. One source of truth: the Payload config

All menus, labels, help texts, options, colours, list columns, filters and views come from the config. Studio code must not name a collection, field or option.

| What | Where it is declared |
|---|---|
| Menu groups (modules): label, hint, icon, tone, order | `src/studio/modules.ts` → `studioModules` |
| Which module an entity belongs to, plus its icon and view | `custom: studio({...})` on the collection or global |
| Field label | `label: l('English', 'Indonesia')` |
| Field help (shown in the ⓘ tip) | `admin.description: l(...)` |
| Option labels | `options: [{ value, label: l(...) }]` |
| Option colours | `custom: { tones: { value: 'green' } }` |
| Conditional field | `...showIf('otherField', 'value')` |
| Special widget | `custom: { widget: 'color' \| 'phone' \| 'steps' }` |
| Sidebar card in the form | `admin.position: 'sidebar'` |
| Form tabs | an unnamed `type: 'tabs'` field |

`buildStudioSchema()` (`src/studio/schema.ts`) turns the config into JSON for the client. A new field or collection shows up in Studio without any Studio code change.

### `studio({...})` options

| Key | Meaning |
|---|---|
| `module`, `icon`, `order` | Menu placement (required) |
| `view` | `table` · `cards` · `inbox` · `media` (collections only; globals always open as a form) |
| `titleField`, `subtitleField` | Record title and the second line under it |
| `imageField` | Upload field used as the thumbnail |
| `columns` | Table columns (field paths, plus `createdAt` / `updatedAt`) |
| `filters` | Select, relationship or checkbox fields offered as list filters |
| `statusField` | Select field shown as the status badge. In the inbox it becomes the step bar; in lists it powers the bulk "Set status" action. |
| `archiveValue` | Status value that means archived (e.g. `hidden`). Adds the bulk "Archive" action. |
| `notesField` | Long text the team edits directly in the inbox |
| `publicPath` | Website URL, e.g. `/product/{slug}`, used by "Open on website" |
| `glance` | Status counts on the Studio home page |

## 2. Language

- The Studio UI is bilingual: Indonesian (default) and English. The website itself stays English-only.
- Every label, help text, option, tab, section and row label in the config is `l(en, id)`. Plain strings are not allowed.
- Interface texts (buttons, messages) live in `src/studio/i18n.ts`. Both languages must have the same keys; TypeScript enforces this.
- Switching language must never reload the page or lose unsaved input. The choice is kept in the `mg-studio-locale` cookie, so the server renders the right language on the next load.

## 3. Wording and help

- Never show technical names (`slug`, `relationTo`, field keys) as labels. Use words staff use: "Web address", not "slug".
- Every field shows its label, a red `*` when it is required, and an ⓘ tip. The tip shows the help text first and the technical name second. Developers can find the field; staff can ignore it.
- Errors appear under the field, in plain words ("Product name is required."). Tabs that contain an error get a red dot.

## 4. Colour carries meaning

Use only these tones, through `toneClasses` / `Badge`. Do not use hex values in components.

| Tone | Meaning |
|---|---|
| `brand` (maroon) | Primary action, brand items |
| `green` | Shown, done, confirmed |
| `amber` | Waiting, in progress |
| `red` | New and needs attention; destructive |
| `blue` | Informational, sent |
| `violet` | Special roles |
| `gray` | Hidden, closed, neutral |

The palette lives in `src/app/(studio)/studio.css` (light and dark).

## 5. Screens

- **Shell**: maroon navbar (menu grid, module, sibling links, language, theme, account) plus a collapsible sidebar built from the modules. The mobile drawer has the same content.
- **Lists**: 50 rows per page. Search, filters, sort, page and view are kept in the URL, so reloads and shared links keep them. Show an empty state with the next action.
  - The toolbar is one compact row: search, a filter icon button (with the active count), export, and the view switch. Active filters show as removable chips under it. There is no tall filter card.
  - Table headers work like D365: click a header to sort ascending/descending or filter that column. Choices come from options, related records or yes/no; text columns filter with "contains". The filterable fields are `studio.filters` plus the table columns.
  - Every row and card has a checkbox. Selecting rows opens a floating bar whose actions come from the config: Export CSV (always), Archive (`archiveValue`), Set status (`statusField`), Delete (only with delete permission). "Export all" exports every record matching the current filters.
  - CSV columns are the entity's fields, labelled in the active language and formatted as staff read them. The file has a BOM so Excel shows accents correctly.
- **Record form**: sticky header (title, status, actions), then tabs, then sections, with sidebar fields in a "Settings" card. Unsaved changes are flagged, and leaving the page asks first.
  - Header actions are icon pills whose label slides open on hover or focus: Open on website (outline), Delete (red outline), Discard (soft fill), Save (filled; Ctrl+S).
- **Inbox**: list on the left, detail on the right. The status step bar saves with one click. Reply buttons are found from the config: the first `email` field, and the first field with `widget: 'phone'`.
- **Photos**: images are shrunk in the browser before upload (Vercel's 4.5 MB limit). The first photo is the main photo. Drag to reorder.
- Prices are never shown anywhere.

## 6. Brand assets

`public/mark.png` is the emblem cropped from the logo, used in the Studio navbar and on the login screen. `public/icon.png` and `public/favicon.ico` are the favicon for the website, the Studio and the Payload admin. Never squeeze the wide `logo.png` (with its wordmark) into a square.

## 7. Access

Studio asks `/api/access` and hides actions the user may not perform. The server still enforces every rule. Access rules live only in the collection config.

## 8. Adding something

1. Add the field or collection with bilingual labels and help.
2. Collection or global: add `custom: studio({ module, icon, order, ... })` and `admin.group: studioModules.<module>.label`.
3. New icon: register it in `src/studio/ui/icons.tsx`.
4. Run `npm run check:studio`, `npx tsc --noEmit` and `npm run lint`.
