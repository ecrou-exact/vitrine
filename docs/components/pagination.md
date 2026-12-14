# `<vt-pagination>`

`<vt-pagination>` is a pager on its own. It knows the current page and the number of pages, draws the controls and fires `vt-page-change`; your code loads the page. Use it under any list, grid or search results.

```html
<vt-pagination total="243" page-size="20" page="3" first-last></vt-pagination>
```

```js
document.querySelector('vt-pagination').addEventListener('vt-page-change', (event) => {
  const { page, offset, pageSize } = event.detail;
  loadResults({ offset, limit: pageSize });
});
```

The number of pages comes from `total` and `page-size` (default `10`), or from `pages` when you only know the page count.

## Variants

| `variant`           | What it draws                                                                |
| ------------------- | ---------------------------------------------------------------------------- |
| `numbers` (default) | Previous, page numbers with gaps (`1 … 5 6 7 … 20`), next.                   |
| `simple`            | "Previous", "Page 3 of 10", "Next".                                          |
| `compact`           | Arrows around a page field: `‹ [ 3 ] of 10 ›`.                               |
| `dots`              | Dots, as under a carousel; the current one is longer.                        |
| `more`              | A "Show more (20 of 243)" button: the page grows, the offset stays 0.        |
| `bar`               | A slider to scrub through many pages, with "Page 3 of 10".                   |
| `full`              | The range ("41–60 of 243"), first and last, numbers, a page size and a jump. |

```html
<vt-pagination variant="simple" pages="12" page="4"></vt-pagination>
<vt-pagination variant="compact" pages="380"></vt-pagination>
<vt-pagination variant="dots" pages="6" page="2"></vt-pagination>
<vt-pagination variant="more" total="243" page-size="20"></vt-pagination>
<vt-pagination variant="bar" pages="500" page="120"></vt-pagination>
<vt-pagination variant="full" total="1250" page-size="25" page="7"></vt-pagination>
```

## Parts you can add

- `first-last`: buttons to the first and last pages.
- `prev-next="false"`: no previous and next buttons (`numbers` and `dots`).
- `labels`: "Previous" and "Next" written next to the arrows (texts: `prev-text`, `next-text`).
- `show-range`: "41–60 of 243" (needs `total`).
- `page-sizes="10, 25, 50"`: a "Per page" menu; changing it keeps the first item of the page in view.
- `jump`: a "Go to page" field.
- `siblings` (default `1`) and `boundaries` (default `1`): how many numbers around the current page and at each end.
- `loop`: next on the last page goes to the first one.
- `hide-single`: hidden when there is only one page.

## Look

| Attribute    | Values                                   | Default   |
| ------------ | ---------------------------------------- | --------- |
| `shape`      | `rounded`, `pill`, `square`, `circle`    | `rounded` |
| `appearance` | `outline`, `ghost`, `solid`, `underline` | `outline` |
| `size`       | `small`, `medium`, `large`               | `medium`  |
| `align`      | `start`, `center`, `end`, `between`      | `center`  |

`--vt-pagination-gap` and `--vt-pagination-size` set the space between the controls and their height.

## Links

For lists rendered on the server, `href` makes every page a link: `{page}`, `{offset}` and `{size}` are replaced. Only `http:`, `https:` and relative URLs are used. `vt-page-change` still fires first; cancel it to stay on the page and load the results yourself.

```html
<vt-pagination total="243" page="3" href="?page={page}"></vt-pagination>
```

## Attributes

| Attribute     | Values                                                        | Default            | Description                            |
| ------------- | ------------------------------------------------------------- | ------------------ | -------------------------------------- |
| `total`       | number                                                        | —                  | Number of items.                       |
| `pages`       | number                                                        | `1`                | Number of pages, without `total`.      |
| `page`        | number                                                        | `1`                | Current page, from 1.                  |
| `page-size`   | number                                                        | `10`               | Items per page.                        |
| `page-sizes`  | list of numbers                                               | —                  | Choices of the "Per page" menu.        |
| `variant`     | `numbers`, `simple`, `compact`, `dots`, `more`, `bar`, `full` | `numbers`          | The kind of pager.                     |
| `siblings`    | 0 to 5                                                        | `1`                | Numbers on each side of the current.   |
| `boundaries`  | 0 to 5                                                        | `1`                | Numbers always shown at each end.      |
| `first-last`  | boolean                                                       | off (`full`: on)   | First and last page buttons.           |
| `prev-next`   | boolean                                                       | on                 | Previous and next buttons.             |
| `labels`      | boolean                                                       | off (`simple`: on) | Text on the previous and next buttons. |
| `prev-text`   | text                                                          | "Previous"         | Text of the previous button.           |
| `next-text`   | text                                                          | "Next"             | Text of the next button.               |
| `jump`        | boolean                                                       | off (`full`: on)   | A "Go to page" field.                  |
| `show-range`  | boolean                                                       | off (`full`: on)   | "41–60 of 243".                        |
| `loop`        | boolean                                                       | off                | Wraps around at the ends.              |
| `href`        | URL template                                                  | —                  | Pages as links.                        |
| `label`       | text                                                          | "Pagination"       | Accessible name of the navigation.     |
| `disabled`    | boolean                                                       | off                | Every control disabled.                |
| `hide-single` | boolean                                                       | off                | Hidden with a single page.             |
| `theme`       | `auto`, `light`, `dark`, …                                    | `auto`             | Color theme.                           |
| `lang-ui`     | language code                                                 | the page's         | Language of the interface.             |

## Properties and methods

`page` (read and write), `pageSize` (read and write), `total` (read and write), `pageCount` and `offset` (read-only). `next()`, `previous()`, `first()`, `last()` and `goTo(page)` act as the reader would: they fire `vt-page-change`. Setting `page` does not fire it.

## Events

| Event            | Detail                                            | When                                        |
| ---------------- | ------------------------------------------------- | ------------------------------------------- |
| `vt-page-change` | `{ page, previous, pageSize, offset, pageCount }` | A page or page size was chosen. Cancelable. |

## CSS parts

`pagination`, `nav`, `list`, `button`, `page`, `current`, `first`, `previous`, `next`, `last`, `gap`, `status`, `range`, `page-size`, `jump`, `more`, `slider`, `dot`.

## Accessibility

The controls sit in a `<nav>` landmark named "Pagination" (`label`). The current page has `aria-current="page"`; arrows and dots have names ("Next page", "Page 4"). Left and Right arrows move between the controls, Home and End go to the ends, Page Up and Page Down change the page. Each change is announced ("Page 4 of 12"), and the focus stays on the control you used.
