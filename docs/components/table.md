# `<vt-table>`

`<vt-table>` is a complete data table: typed sorting on several columns, filters per column, a global search, row selection with a bulk action bar, grouping, expandable rows, a column chooser, resizable, reorderable and pinned columns, footer aggregates, cell editing, pagination or virtual scrolling, a full keyboard grid and a card layout on narrow screens.

```html
<vt-table variant="full" row-key="id" label="Users" src="/api/users.json"></vt-table>
```

Cells are inserted as text, never parsed as HTML. Links are kept only for `http:` and `https:` URLs.

## Quick start

```html
<vt-table src="/api/captures.json" sort="captures:desc" page-size="25"></vt-table>
```

More initial state, still without JavaScript:

```html
<vt-table
  src="/api/captures.json"
  row-key="uuid"
  sort="captures:desc,name"
  filter="status:=done"
  hidden-columns="uuid"
  group-by="site"
  density="compact"
></vt-table>
```

Every attribute is listed with its values in [Attributes](#attributes).

## Data

The text content (inline `<template>`, `src` or `content`) can be:

| Input               | Example                                          |
| ------------------- | ------------------------------------------------ |
| Array of objects    | `[{"id":1,"name":"Ada"},{"id":2,"name":"Alan"}]` |
| Array of arrays     | `[["id","name"],[1,"Ada"]]` (first row: header)  |
| `{ columns, rows }` | `{"columns":["id","name"],"rows":[…]}`           |
| CSV / TSV           | `id,name\n1,Ada` (`format="csv"` to force it)    |

In an application, set the `data` and `columns` properties instead. `data` keeps your objects: the bulk action, selection and edit events hand them back as they are.

```js
const table = document.querySelector('vt-table');
table.columns = [
  { key: 'id', label: 'ID', width: 70 },
  { key: 'name', editable: true },
  { key: 'salary', type: 'number', aggregate: 'avg', format: (v) => `${v.toLocaleString()} €` },
  { key: 'site', type: 'url', hidden: true },
];
table.data = await (await fetch('/api/users')).json();
```

### Column definition

| Property     | Description                                                                                      |
| ------------ | ------------------------------------------------------------------------------------------------ |
| `key`        | Property of the row objects (required).                                                          |
| `label`      | Header text (default: the key, humanized: `created_at` → `Created at`).                          |
| `type`       | `text`, `number`, `date`, `boolean` or `url` (default: inferred from the values).                |
| `width`      | Width in pixels (default: estimated from the content).                                           |
| `align`      | `start`, `center` or `end` (numbers are aligned to the end).                                     |
| `hidden`     | Hidden at first; the column chooser shows it again.                                              |
| `sortable`   | `false` to forbid sorting.                                                                       |
| `filterable` | `false` to remove its filter field.                                                              |
| `editable`   | Editable when the `editable` attribute is set (when no column is marked, all are).               |
| `resizable`  | `false` to lock its width.                                                                       |
| `aggregate`  | Footer value: `count`, `sum`, `avg`, `min` or `max`.                                             |
| `format`     | `(value, row) => string`: display text (also searched and copied as shown).                      |
| `render`     | `(value, row) => Node \| string`: custom cell content. You build the node: sanitize it yourself. |

## Variants

| Feature                        | `simple` (default) | `full`     |
| ------------------------------ | ------------------ | ---------- |
| `header`, `dot`                | off                | on         |
| `search` (filters rows)        | off                | on         |
| `copy` (TSV), `download` (CSV) | off                | on         |
| `fullscreen`                   | off                | on         |
| `sortable`, `resizable`        | on                 | on         |
| `filters` (filter row)         | off                | on         |
| `selectable`                   | `none`             | `multiple` |
| `column-menu` (menus, chooser) | off                | on         |
| `reorderable`                  | off                | on         |
| `expandable` (row details)     | off                | on         |
| `row-numbers`                  | off                | on         |

## Features

**Sorting** — click a header: ascending, descending, then the original order. Shift+click adds the column to the sort (its rank is shown). Numbers, dates and booleans sort by value, text in natural order (`item 2` before `item 10`), empty cells always last.

**Filters** — the filter row takes, per column:

| Filter                           | Matches                      |
| -------------------------------- | ---------------------------- |
| `ada love`                       | cells containing every word  |
| `=ada`                           | exactly `ada` (case ignored) |
| `!test`                          | cells not containing `test`  |
| `>10`, `<=5`, `!=0`              | numbers and dates compared   |
| `1..5`, `2024-01-01..2024-03-31` | ranges, bounds included      |
| `empty`, `!empty`                | blank or filled cells        |

Boolean columns get a Yes / No select. Active filters, grouping and multi-column sorts are shown as chips above the table, each removable.

**Selection and bulk actions** — `selectable="multiple"` (or `single`) adds checkboxes. Shift+click selects a range, Ctrl/⌘+click toggles a row, the header box selects every row matching the filters, a group box its group. The selection bar copies the rows (TSV, ready to paste in a spreadsheet), downloads them as CSV or JSON, and shows your own actions:

```js
table.bulkActions = [
  { id: 'archive', label: 'Archive' },
  { id: 'delete', label: 'Delete', danger: true },
];
table.addEventListener('vt-bulk-action', async (event) => {
  const { action, keys, rows } = event.detail;
  if (action === 'delete' && (await api.delete(keys))) table.removeRows(keys);
});
```

**Grouping** — `group-by="team"` or a header menu. Groups show their count, open and close with a click, Enter or ← →; the toolbar expands or collapses them all.

**Details** — `expandable` adds a chevron per row that shows every field, hidden columns included.

**Columns** — the columns button lists them all: show, hide, and reorder with the arrows or Alt+↑ ↓. Drag a header to move it, its edge to resize it (double-click fits the content). The header menu sorts, filters, groups, moves, pins (keeps the columns up to it visible when scrolling sideways), fits, hides, and picks the footer aggregate.

**Footer** — `footer` sums the number columns (identifiers such as `id` are skipped); each column's menu picks `count`, `sum`, `avg`, `min` or `max`. Aggregates use the filtered rows.

**Editing** — with `editable`, double-click, Enter or F2 edits a cell; Enter saves, Escape cancels, Tab moves to the next editable cell. The value keeps its type (a number stays a number). `vt-cell-edit` is cancelable: call `preventDefault()` to refuse the change, for example after a failed save.

**Size** — the density button cycles compact, normal and comfortable rows. `page-size` sets the rows per page (the pager also lets the reader choose); `page-size="0"` shows every row in one scroll area with **virtual scrolling**: only the visible rows are in the page, so 100 000 rows scroll smoothly. Set `max-height` to choose its height.

**Narrow screens** — under `card-breakpoint` (560 px of element width), `layout="auto"` shows each row as a card with a sort select. `layout="table"` or `layout="cards"` forces a layout.

**Saved layout** — `persist="users"` saves the column order, visibility, widths, sort, grouping, density and page size in `localStorage`. The `state` property reads and restores the same object (plus filters), for example to keep it in the URL or on your server.

## Cell displays

Every column can choose how its cells look with `display` (default: from its type). All of it also works in HTML through the `columns` attribute, which takes the same JSON as the property.

| `display`  | Shows                                                   | Options                                                        |
| ---------- | ------------------------------------------------------- | -------------------------------------------------------------- |
| `text`     | Text, cut after `maxLength` characters with **See all** | `maxLength` (140; `0` never cuts), `lines`, `prefix`, `suffix` |
| `number`   | Number in the locale                                    | `decimals`, `grouping: false`, `prefix`, `suffix`              |
| `currency` | `€1,234.50`                                             | `currency` (`EUR`), `decimals`                                 |
| `percent`  | `42 %`                                                  | `ratio: true` for 0–1 values                                   |
| `bytes`    | `1.5 MB`                                                | —                                                              |
| `date`     | Date as written, or formatted                           | `dateStyle`: `short`, `medium`, `long`, `datetime`, `time`     |
| `relative` | `3 hours ago` (full date in the tooltip)                | —                                                              |
| `badge`    | One colored chip per value                              | `colors`, `labels`, `autoColors`                               |
| `status`   | A colored dot and the text                              | `colors`, `labels`                                             |
| `tags`     | Chips from an array or `a, b, c`, then **+N**           | `maxItems` (3), `colors`                                       |
| `progress` | A bar, red → orange → green                             | `max` (100), `thresholds`, `tone`                              |
| `rating`   | Stars, halves included                                  | `max` (5)                                                      |
| `link`     | A link (http(s), mailto, tel or relative only)          | `href` (`/users/{id}`), `linkText`                             |
| `email`    | A `mailto:` link                                        | —                                                              |
| `image`    | A picture                                               | `src` (`/img/{id}.png`), `alt`, `size`                         |
| `avatar`   | A round picture or initials, the text and a second line | `src`, `subtitle` (`{email}`)                                  |
| `code`     | Monospace text                                          | `maxLength`                                                    |
| `color`    | A swatch and the color                                  | —                                                              |
| `json`     | Objects and arrays as compact JSON, with **See all**    | `maxLength` (80)                                               |
| `boolean`  | ✓ / ✕, or badges with `trueLabel` / `falseLabel`        | `trueLabel`, `falseLabel`                                      |

Colors are `gray`, `red`, `orange`, `yellow`, `green`, `teal`, `blue`, `purple` and `pink`. Without `colors`, each value gets a stable color of its own. `emptyText` sets the text of empty cells.

```html
<vt-table columns='[
  {"key":"state","display":"status","colors":{"open":"green","closed":"gray"}},
  {"key":"labels","display":"tags","maxItems":2},
  {"key":"title","maxLength":60}
]' src="/api/issues.json"></vt-table>
```

**Long content** — whatever the text, a row keeps its height: cells are cut with an ellipsis, **See all** opens one in place (the row grows only while it is open), the row details show every field in full, and widths are bounded. With virtual scrolling, **See all** opens the row details instead. On narrow screens the table turns into cards.

## Filter bar

`query-bar` (full variant) adds a field that turns what you type into conditions, like tags:

| Typed                                      | Condition                         |
| ------------------------------------------ | --------------------------------- |
| `team:Core`                                | Team contains “Core”              |
| `team:=Core`                               | Team is exactly Core              |
| `team:Core,Infra`                          | Team is Core or Infra             |
| `-team:Core`                               | Team is not Core                  |
| `score:>50`, `date:2024-01-01..2024-06-30` | Comparisons and ranges            |
| `ada`                                      | Any visible column contains “ada” |

Typing `team:` suggests the most frequent values with their counts; ↑ ↓ and Enter pick one, Backspace removes the last chip, a click on a chip edits it. Between chips, **AND** / **OR** (and the **Match all / Match any** button) choose how they combine. Conditions are in `state.conditions` and `state.match`.

## Selection

- The header box selects **the page** (`select-all="all"`: every matching row). The arrow next to it (`select-menu`) offers: select the page, all matching rows, every row ignoring filters, invert the page, unselect the page, clear.
- `select-on-click` selects a row with a simple click (Shift+click: a range).
- `bulk-bar="false"` keeps the selection without the action bar; the count is shown in the pager.

## Pagination

| Attribute        | Values                                                                                                                                                     |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pagination`     | `pages` (numbers with gaps, first / last, jump to a page), `simple` (previous / next), `more` (Show more, Show all), `none` (every row, virtual scrolling) |
| `page-size`      | Rows per page (default 50); `0` is `none`.                                                                                                                 |
| `pager-position` | `bottom` (default), `top` or `both`.                                                                                                                       |
| `page-sizes`     | `false` hides the rows-per-page select.                                                                                                                    |

**Sticky header** — the table scrolls in its own box (`max-height`, default `min(78vh, 760px)`) so the header and the footer stay visible; the page keeps scrolling past the table. `sticky-header="false"` lets the table take its full height.

## Keyboard

The table is one tab stop (an ARIA grid); the arrows move between cells. The keyboard button shows this list.

| Keys                        | Action                                           |
| --------------------------- | ------------------------------------------------ |
| ↑ ↓ ← →                     | Move between cells (and into the headers)        |
| Home / End, Ctrl+Home / End | First or last cell of the row / of the table     |
| PageUp / PageDown           | One screen up or down                            |
| Space                       | Select the row (on a header: sort)               |
| Shift+↑ ↓, Shift+Space      | Extend the selection                             |
| Ctrl/⌘+A                    | Select every matching row                        |
| Escape                      | Clear the selection, close a menu                |
| Enter                       | Edit, open details or a group; on a header: sort |
| Shift+Enter (header)        | Add the column to the sort                       |
| F2                          | Edit the cell                                    |
| + / −                       | Open or close details and groups                 |
| Ctrl/⌘+C                    | Copy the selected rows, or the cell              |
| Alt+← → (header)            | Move the column                                  |
| Alt+Shift+← → (header)      | Resize the column                                |
| Alt+↓ (header)              | Open the column menu                             |
| /                           | Search                                           |
| ?                           | Show the shortcuts                               |

## Attributes

Every parameter below is an attribute: no JavaScript is needed. Boolean attributes are on when present (`sortable`) and off with `="false"`. Lists of column keys are comma-separated.

| Attribute         | Values                                                                                | Default                     | Example                             |
| ----------------- | ------------------------------------------------------------------------------------- | --------------------------- | ----------------------------------- |
| `sort`            | `key[:asc\|desc]` or `-key`, comma-separated for several columns                      | none (data order)           | `sort="captures:desc,name"`         |
| `filter`          | `key:filter` pairs separated by `;` (filter syntax above)                             | none                        | `filter="status:=open; score:>50"`  |
| `hidden-columns`  | Column keys                                                                           | columns with `hidden`       | `hidden-columns="id,created_at"`    |
| `group-by`        | A column key                                                                          | none                        | `group-by="team"`                   |
| `page-size`       | 5–1000, or `0` (every row, virtual scrolling)                                         | `50`                        | `page-size="25"`                    |
| `pagination`      | `pages`, `simple`, `more`, `none`                                                     | `pages`                     | `pagination="more"`                 |
| `pager-position`  | `bottom`, `top`, `both`                                                               | `bottom`                    | `pager-position="both"`             |
| `page-sizes`      | boolean                                                                               | on                          | `page-sizes="false"`                |
| `density`         | `compact`, `normal`, `comfortable`                                                    | `normal`                    | `density="compact"`                 |
| `pinned`          | 0–20: leading columns kept visible when scrolling sideways                            | `0`                         | `pinned="1"`                        |
| `columns`         | Column keys, or the JSON of the column definitions                                    | inferred from the data      | `columns="name,captures,last_seen"` |
| `row-key`         | Property identifying a row (set it for selection and edits that survive data changes) | the row position            | `row-key="uuid"`                    |
| `format`          | `auto`, `json`, `csv`                                                                 | `auto` (detected)           | `format="csv"`                      |
| `sortable`        | boolean: headers sort the table                                                       | on                          | `sortable="false"`                  |
| `filters`         | boolean: filter row shown at first (the funnel button toggles it)                     | `full`: on                  | `filters`                           |
| `query-bar`       | boolean: the filter bar                                                               | `full`: on                  | `query-bar`                         |
| `selectable`      | `none`, `single`, `multiple`                                                          | `none` (`full`: `multiple`) | `selectable="single"`               |
| `select-all`      | `page`, `all`: what the header box selects                                            | `page`                      | `select-all="all"`                  |
| `select-menu`     | boolean                                                                               | on                          | `select-menu="false"`               |
| `select-on-click` | boolean                                                                               | off                         | `select-on-click`                   |
| `bulk-bar`        | boolean                                                                               | on                          | `bulk-bar="false"`                  |
| `column-menu`     | boolean: header menus and the column chooser                                          | `full`: on                  | `column-menu`                       |
| `resizable`       | boolean                                                                               | on                          | `resizable="false"`                 |
| `reorderable`     | boolean                                                                               | `full`: on                  | `reorderable`                       |
| `expandable`      | boolean: row details                                                                  | `full`: on                  | `expandable`                        |
| `editable`        | boolean: cell editing                                                                 | off                         | `editable`                          |
| `footer`          | boolean: footer with aggregates                                                       | off                         | `footer`                            |
| `row-numbers`     | boolean                                                                               | `full`: on                  | `row-numbers`                       |
| `wrap`            | boolean: long text wraps (turns off virtual scrolling)                                | off                         | `wrap`                              |
| `sticky-header`   | boolean                                                                               | on                          | `sticky-header="false"`             |
| `layout`          | `auto`, `table`, `cards`                                                              | `auto`                      | `layout="table"`                    |
| `card-breakpoint` | Width in pixels under which `auto` shows cards                                        | `560`                       | `card-breakpoint="720"`             |
| `persist`         | `localStorage` key of the saved layout                                                | none                        | `persist="captures"`                |
| `density-toggle`  | boolean: the button that cycles the row height                                        | on                          | `density-toggle="false"`            |
| `shortcuts`       | boolean: the button listing the keyboard shortcuts (they keep working)                | on                          | `shortcuts="false"`                 |
| `column-chooser`  | boolean: the columns button of the toolbar (the header menus stay)                    | on with `column-menu`       | `column-chooser="false"`            |

Unknown column keys in `sort`, `filter`, `hidden-columns` and `group-by` are ignored, so the same markup works while the data loads.

Common attributes (`variant`, `theme`, `src`, `max-height`, `label`, `search`, `copy`, `download`, `fullscreen`, `lang-ui`…) are described in [common-attributes.md](../common-attributes.md).

## Properties and methods

| Member                              | Description                                                       |
| ----------------------------------- | ----------------------------------------------------------------- |
| `data`                              | The rows. Takes precedence over the text; `null` goes back to it. |
| `columns`                           | Column definitions.                                               |
| `bulkActions`                       | `[{ id, label, icon?, danger? }]` shown in the selection bar.     |
| `state`                             | Layout and query, see [State](#state).                            |
| `selection` / `selectedKeys`        | Selected rows / their keys.                                       |
| `select(keys, { add })`             | Selects rows by key.                                              |
| `selectAll()`, `clearSelection()`   | —                                                                 |
| `getRows({ filtered, selected })`   | Rows in display order.                                            |
| `exportData(format, { selected })`  | `csv`, `tsv` or `json` text of the visible columns.               |
| `updateRow(key, patch)`             | Changes fields of a row.                                          |
| `addRows(rows)`, `removeRows(keys)` | —                                                                 |
| `expandAll()`, `collapseAll()`      | Groups, or row details when not grouped.                          |
| `resetLayout()`                     | Back to the column definitions.                                   |

## State

The `state` property reads or sets the whole layout and query at once, for example to keep it in the URL or on your server. Setting it changes only the parts it names.

| Field        | Format                                                               | Attribute        |
| ------------ | -------------------------------------------------------------------- | ---------------- |
| `sort`       | `[{ key, direction: "ascending" \| "descending" }]`, first one first | `sort`           |
| `filters`    | `{ key: filter }`                                                    | `filter`         |
| `conditions` | `[{ key: string \| null, value, not? }]` (filter bar)                | —                |
| `match`      | `"all"` (AND) or `"any"` (OR)                                        | —                |
| `columns`    | `[{ key, hidden, width?, aggregate? }]`, in display order            | `hidden-columns` |
| `groupBy`    | column key or `null`                                                 | `group-by`       |
| `density`    | `"compact"`, `"normal"`, `"comfortable"`                             | `density`        |
| `pageSize`   | number (`0`: every row)                                              | `page-size`      |
| `pinned`     | number                                                               | `pinned`         |

```js
table.state = {
  sort: [{ key: 'captures', direction: 'descending' }, { key: 'name', direction: 'ascending' }],
  filters: { status: '=done' },
  groupBy: null,
};
localStorage.setItem('my-view', JSON.stringify(table.state));
```

**Who wins** — attributes give the initial state. What the reader does (a header click, a filter, the column chooser), the layout saved under `persist` and a `state` you set all override them. Changing an attribute later applies it again and replaces the reader's choice for that part. `persist` saves everything except the filters, so `filter` applies on each load.

## Events

| Event              | Detail                                               |
| ------------------ | ---------------------------------------------------- |
| `vt-sort`          | `{ column, name, direction, sort }`                  |
| `vt-filter-change` | `{ filters, query, shown }`                          |
| `vt-select`        | `{ keys, rows, count }`                              |
| `vt-bulk-action`   | `{ action, keys, rows }`                             |
| `vt-cell-edit`     | `{ key, column, value, previous, row }` (cancelable) |
| `vt-column-change` | `{ columns }`                                        |
| `vt-row-activate`  | `{ key, row }` — Enter or double-click               |
| `vt-toggle`        | `{ group, expanded }` or `{ key, expanded }`         |

## CSS parts

`table`, `header-cell`, `cell`, `row`, `group-row`, `filter`, `bulk-bar`, `pager`, `card`, `menu`, plus the common parts.

## Limits

200 000 rows and 500 columns are kept. CSV exports prefix cells starting with `=`, `+`, `-` or `@` with `'` so spreadsheets do not run them as formulas.
