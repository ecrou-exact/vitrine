# `<vt-empty-state>`

`<vt-empty-state>` shows what to do when there is nothing yet: an icon, a heading, a short text and an action. Use it for an empty list, a search with no results or a first visit.

```html
<vt-empty-state heading="No invoices yet" action="Create an invoice" secondary-action="Import">
  Invoices you create or import appear here.
</vt-empty-state>
```

## Text and actions

Write the text inside the element, with your own markup, or set `text`. `action` adds the main button and `secondary-action` a quieter one; with `action-href` or `secondary-href` they become links (only `http:`, `https:`, `mailto:` and relative URLs). Both fire `vt-action`. For your own controls, use the `actions` slot.

```js
document.querySelector('vt-empty-state').addEventListener('vt-action', (event) => {
  if (event.detail.action === 'primary') openInvoiceForm();
});
```

## Icon

`icon` picks a built-in icon: `inbox` (default), `search`, `folder`, `file`, `upload`, `user`, `calendar`, `info`, `warning`… or `none`. Put an illustration of your own in the `icon` slot.

## Attributes

| Attribute          | Values                       | Default            | Description                      |
| ------------------ | ---------------------------- | ------------------ | -------------------------------- |
| `heading`          | text                         | "Nothing here yet" | The heading.                     |
| `text`             | text                         | the content        | The text under the heading.      |
| `icon`             | an icon name or `none`       | `inbox`            | The icon.                        |
| `action`           | text                         | —                  | Label of the main button.        |
| `action-href`      | URL                          | —                  | Makes the main action a link.    |
| `secondary-action` | text                         | —                  | Label of a second button.        |
| `secondary-href`   | URL                          | —                  | Makes the second action a link.  |
| `variant`          | `simple`, `full`             | `simple`           | `full` draws a dashed panel.     |
| `size`             | `compact`, `normal`, `large` | `normal`           | Spacing and icon size.           |
| `theme`            | `auto`, `light`, `dark`, …   | `auto`             | Color theme.                     |
| `lang-ui`          | language code                | the page's         | Language of the default heading. |

## Events

| Event       | Detail                                 | When                 |
| ----------- | -------------------------------------- | -------------------- |
| `vt-action` | `{ action: "primary" \| "secondary" }` | A button was chosen. |

## Slots and CSS parts

Slots: the default slot (text), `icon`, `actions`. Parts: `empty-state`, `icon`, `heading`, `text`, `actions`, `action`, `secondary-action`.

## Accessibility

The heading is an `<h2>`; the icon is decorative. Buttons are native buttons or links, reachable with the keyboard.
