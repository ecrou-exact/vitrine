# `<vt-toast>`

`<vt-toast>` shows notifications that stack in a corner of the page: a type, a heading, a text, an action ("Undo") and a close button. Each closes after a timeout, paused while the pointer is over the stack, while it has the keyboard focus and while the page is hidden.

```html
<vt-toast position="bottom-end"></vt-toast>
<script type="module">
  const toasts = document.querySelector('vt-toast');
  toasts.show({ type: 'success', heading: 'Invoice sent', message: 'To ada@example.com', action: 'Undo' });
</script>
```

`VtToast.show(options)` does the same without markup: it uses the first `<vt-toast>` of the page and adds one to `<body>` when there is none.

## Flash messages

Messages rendered by the server can be written inside the element: each child with `data-toast` becomes a toast when the element connects, then leaves the page. `data-type`, `data-heading`, `data-action`, `data-href` and `data-duration` match the options below; the text is read as text.

```html
<vt-toast>
  <p data-toast data-type="success" data-heading="Signed in">Welcome back, Ada.</p>
</vt-toast>
```

## Options of `show()`

`show()` takes a message, or an object:

| Option        | Type                                  | Default                  | Description                                          |
| ------------- | ------------------------------------- | ------------------------ | ---------------------------------------------------- |
| `message`     | string                                | —                        | The text.                                            |
| `heading`     | string                                | —                        | A short heading, in bold.                            |
| `type`        | `info`, `success`, `warning`, `error` | `info`                   | Color, icon and how it is announced.                 |
| `action`      | string                                | —                        | Label of an action button; it then closes the toast. |
| `href`        | URL                                   | —                        | Makes the action a link.                             |
| `duration`    | milliseconds or `"5s"`                | the element's `duration` | `0` keeps it until closed.                           |
| `dismissible` | boolean                               | `true`                   | Show a close button.                                 |
| `id`          | string                                | generated                | Showing the id of a toast on screen replaces it.     |

It returns the toast's id. Every text is shown as text, never as HTML.

## Attributes

| Attribute  | Values                                                                              | Default         | Description                                 |
| ---------- | ----------------------------------------------------------------------------------- | --------------- | ------------------------------------------- |
| `position` | `top-start`, `top-center`, `top-end`, `bottom-start`, `bottom-center`, `bottom-end` | `bottom-end`    | Corner of the page.                         |
| `duration` | duration                                                                            | `5s`            | Default time before a toast closes.         |
| `max`      | number                                                                              | `5`             | Toasts on screen at most; the oldest go.    |
| `inline`   | boolean                                                                             | off             | Stack in the page flow instead of a corner. |
| `label`    | text                                                                                | "Notifications" | Accessible name of the stack.               |
| `motion`   | `auto`, `full`, `reduce`                                                            | `auto`          | Follows the reduced-motion setting.         |
| `theme`    | `auto`, `light`, `dark`, …                                                          | `auto`          | Color theme.                                |
| `lang-ui`  | language code                                                                       | the page's      | Language of the interface strings.          |

## Properties and methods

| Member           | Description                        |
| ---------------- | ---------------------------------- |
| `show(options)`  | Shows a toast; returns its id.     |
| `dismiss(id)`    | Closes a toast.                    |
| `clear()`        | Closes every toast.                |
| `toasts`         | Ids on screen, oldest first.       |
| `VtToast.show()` | Static: shows a toast in the page. |

## Events

| Event        | Detail                                                                    | When                  |
| ------------ | ------------------------------------------------------------------------- | --------------------- |
| `vt-action`  | `{ id, action: "primary" }`                                               | An action was chosen. |
| `vt-dismiss` | `{ id, reason: "timeout" \| "close" \| "action" \| "api" \| "overflow" }` | A toast closed.       |

## CSS parts

`toast` (the stack), `item`, `icon`, `heading`, `text`, `action`, `close`.

## Accessibility

The stack is a labelled region. Each toast is announced through live regions that exist from the start: errors and warnings at once, the others politely, with the type said in words. The timeout pauses while the pointer is over the stack and while it has the focus, so it can be read and reached with the keyboard; closing a focused toast moves the focus to the next one. Do not put the only way to do something in a toast: it goes away.
