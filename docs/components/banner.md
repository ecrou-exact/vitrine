# `<vt-banner>`

`<vt-banner>` is a message across the page or a section: maintenance, a new version, an expiring trial. It takes every attribute of [`<vt-alert>`](alert.md), laid out edge to edge with the text centered.

```html
<vt-banner type="warning" action="Status page" action-href="/status" dismissible>
  Scheduled maintenance on Sunday from 02:00 to 04:00 UTC.
</vt-banner>
```

## Position

`position="sticky"` keeps it at the top of the page (or of its scrolling container) while the page scrolls.

## Attributes

The attributes, properties, events and slots of [`<vt-alert>`](alert.md#attributes), plus:

| Attribute  | Values             | Default  | Description                             |
| ---------- | ------------------ | -------- | --------------------------------------- |
| `position` | `static`, `sticky` | `static` | `sticky` keeps it at the top on scroll. |
| `variant`  | `simple`, `full`   | `simple` | `full`: a stronger tint and bold text.  |

The wrapper's CSS part is `banner`.

## Accessibility

As for `<vt-alert>`. A banner present from the start is better with `live="off"`: announcing it at every page load gets in the way.
