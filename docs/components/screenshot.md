# `<vt-screenshot>`

`<vt-screenshot>` shows a capture of a web page (from Lookyloo, Playwright or a browser): zoom from "fit to width" to 400 %, panning by scrolling, a blur for captures that may show harmful or sensitive content, and a before / after comparison.

```html
<vt-screenshot variant="full" blur>
  {"image": "/captures/login.png", "url": "https://login.example.net/", "date": "2026-11-28T10:00:00Z"}
</vt-screenshot>
```

## Content

- An image address or a `data:` URL: `/captures/login.png`.
- Raw base64 of a PNG, JPEG, GIF or WebP, as Lookyloo's API returns it.
- JSON with the capture and its context:

| Key                                                 | Description                                       |
| --------------------------------------------------- | ------------------------------------------------- |
| `image` (or `src`, `screenshot`, `png`)             | The capture: address, `data:` URL or raw base64.  |
| `before` (or `compare`, `previous`)                 | An earlier capture to compare with.               |
| `url` (or `page`, `pageUrl`)                        | The page captured, shown as text.                 |
| `title`                                             | Title of the page.                                |
| `date` (or `captured`, `capture_time`, `timestamp`) | When it was captured: ISO date or Unix time.      |
| `alt`                                               | Text alternative. Default: "Screenshot of {url}". |

SVG is refused (it could carry scripts), and so are addresses with unsafe schemes. Images load without a referrer. With `images="same-origin"`, only images from the page's origin are shown. The page address is never a link: a capture is often of a malicious page.

## Zoom and pan

The toolbar zooms out and in (25 % to 400 %), fits the width or shows the actual size. In the capture, Ctrl (or ⌘) and the wheel zoom, `+` and `-` too, and `0` fits the width. When zoomed in, the capture scrolls: with the mouse, or with the arrow keys once it has the focus.

## Blur

`blur` starts with the capture blurred and a notice: the reader chooses to show it. The eye button blurs it again. Use it for phishing pages, malware lures or content that may shock.

## Comparison

With a `before` image, a slider shows the earlier capture on the left of the line and the new one on the right; `compare="side"` puts them side by side. The buttons of the toolbar switch between the two.

## Attributes

| Attribute | Values                 | Default  | Description                               |
| --------- | ---------------------- | -------- | ----------------------------------------- |
| `blur`    | boolean                | off      | Start blurred, with a button to show it.  |
| `compare` | `slider`, `side`       | `slider` | How a `before` image is compared.         |
| `zoom`    | `fit` or a factor      | `fit`    | Starting zoom (`1` is the actual size).   |
| `images`  | `allow`, `same-origin` | `allow`  | Images from any origin, or only this one. |

`variant`, `label`, `max-height`, `fullscreen`, `theme`, `lang-ui`, `src` and the other [common attributes](../common-attributes.md) apply.

## Properties and events

| Member      | Description                                   |
| ----------- | --------------------------------------------- |
| `content`   | The address, base64 or JSON (read and write). |
| `zoomLevel` | `"fit"` or a factor (read and write).         |
| `blurred`   | Blurred now (read and write).                 |

| Event       | Detail        | When                           |
| ----------- | ------------- | ------------------------------ |
| `vt-toggle` | `{ blurred }` | The blur was turned on or off. |

## CSS parts

`toolbar`, `stage`, `image`, `before`, `range`, `veil`, `info`.

## Accessibility

The capture has a text alternative built from the page address. The scrolling area is focusable and named, so it can be panned with the keyboard. Zoom buttons have names and the zoom level is announced; the comparison is a native range input; the blur notice describes the capture while it is blurred.
