# `<vt-domains>`

`<vt-domains>` lists the domains and IP addresses a page contacted: grouped by registered domain, the site itself apart from third parties, with the number of requests, the data, the IP addresses and the kinds of resources of each host. Made for web captures (Lookyloo, Playwright, browser HAR exports).

```html
<vt-domains variant="full" site="shop.example">
  https://shop.example/ 203.0.113.10
  https://cdn.shop.example/app.js 203.0.113.20
  https://www.googletagmanager.com/gtm.js 142.250.0.1
</vt-domains>
```

## Content

- **A HAR file** (`{ "log": { "entries": [...] } }`): every request with its server IP, size and resource type. The site is the page's main document.
- **A list of URLs**, one per line, each optionally followed by the IP address it resolved to. Lines starting with `#` are ignored.
- **JSON**: a list of URLs or of `{ "url", "ip", "type", "size" }`, or `{ "site", "requests": [...] }`.

At most 20,000 requests are read.

## First party and third parties

Hosts are grouped by registered domain (`cdn.shop.example` and `shop.example` are the same site). The first party is the `site` attribute, else the page of the HAR, else the first URL; every other registered domain is a third party. The registered domain is worked out from the last labels of the name (`co.uk`-like endings are known), without the full Public Suffix List.

Hosts reached over plain `http:` or `ws:` are marked **HTTP**.

## Filters

The filter box keeps the hosts and IP addresses that contain the text; the buttons show all, the site only or third parties only. `filters="false"` hides them.

## Attributes

| Attribute | Values                  | Default   | Description                                 |
| --------- | ----------------------- | --------- | ------------------------------------------- |
| `site`    | domain or URL           | see above | The first-party domain.                     |
| `party`   | `all`, `first`, `third` | `all`     | Which hosts to show first.                  |
| `defang`  | boolean                 | off       | Show host names defanged (`example[.]com`). |
| `filters` | boolean                 | on        | The filter box and the party buttons.       |

`variant`, `label`, `src`, `max-height`, `copy`, `download`, `fullscreen`, `theme`, `lang-ui` and the other [common attributes](../common-attributes.md) apply. In the full variant, **Copy** copies the host names (defanged when `defang` is set) and **Download** saves a CSV file, with cells a spreadsheet would run as formulas escaped.

## Properties and events

| Member    | Description                                     |
| --------- | ----------------------------------------------- |
| `content` | The HAR, JSON or list of URLs (read and write). |
| `domains` | The hosts read, grouped (read-only).            |

| Event              | Detail                    | When                             |
| ------------------ | ------------------------- | -------------------------------- |
| `vt-filter-change` | `{ query, party, shown }` | The filter or the party changed. |

## CSS parts

`summary`, `filters`, `group`, `domain`, `host`.

## Security

Host names, URLs and IP addresses are inserted as text, never as links, and nothing is requested: the component only reads what the capture recorded.

## Accessibility

Each group is a section with a heading and a table: domains are row-group headers, hosts row headers. The filter box has a label, the party buttons say which one is pressed, and filtering keeps the focus in the box.
