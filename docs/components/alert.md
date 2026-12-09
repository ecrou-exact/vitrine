# `<vt-alert>`

`<vt-alert>` is an inline message: information, success, warning or error, with a heading, a text, an action and a close button.

```html
<vt-alert type="warning" heading="Card expiring" action="Update" dismissible>
  Your card ends in March. Update it to keep your plan.
</vt-alert>
```

For a message across the page, use [`<vt-banner>`](banner.md); for a short-lived notification, [`<vt-toast>`](toast.md).

## Types and variants

`type` is `info` (default), `success`, `warning` or `error`: it sets the color, the icon and how screen readers announce it. `variant="full"` makes a bolder box; `icon="false"` hides the icon.

## Closing

`dismissible` adds a close button. Closing fires `vt-dismiss` (cancelable: call `preventDefault()` to keep it) and sets `hidden`. `dismiss()` closes it from code, `show()` or `open = true` brings it back.

## Attributes

| Attribute     | Values                                | Default     | Description                        |
| ------------- | ------------------------------------- | ----------- | ---------------------------------- |
| `type`        | `info`, `success`, `warning`, `error` | `info`      | Kind of message.                   |
| `heading`     | text                                  | —           | A short heading, in bold.          |
| `text`        | text                                  | the content | The message.                       |
| `dismissible` | boolean                               | off         | Show a close button.               |
| `action`      | text                                  | —           | Label of an action button.         |
| `action-href` | URL                                   | —           | Makes the action a link.           |
| `icon`        | boolean                               | on          | Show the type's icon.              |
| `variant`     | `simple`, `full`                      | `simple`    | A tinted box, or a bolder one.     |
| `live`        | `auto`, `polite`, `assertive`, `off`  | `auto`      | How screen readers announce it.    |
| `theme`       | `auto`, `light`, `dark`, …            | `auto`      | Color theme.                       |
| `lang-ui`     | language code                         | the page's  | Language of the interface strings. |

## Properties and methods

| Member      | Description                                  |
| ----------- | -------------------------------------------- |
| `dismiss()` | Closes it (unless `vt-dismiss` is canceled). |
| `show()`    | Shows it again.                              |
| `open`      | Shown or not (read and write).               |

## Events

| Event        | Detail                         | When                        |
| ------------ | ------------------------------ | --------------------------- |
| `vt-action`  | `{ action: "primary" }`        | The action was chosen.      |
| `vt-dismiss` | `{ reason: "close" \| "api" }` | About to close. Cancelable. |

## Slots and CSS parts

Slots: the default slot (message), `actions`. Parts: `alert` (`banner` on `<vt-banner>`), `icon`, `heading`, `text`, `action`, `close`.

## Accessibility

With `live="auto"`, errors and warnings get `role="alert"` (read at once) and the others `role="status"` (read politely). A message present when the page loads is better with `live="off"`: it is read in the page's order. The type is said in words before the text, so it does not rely on color. The close button has an accessible name ("Dismiss").
