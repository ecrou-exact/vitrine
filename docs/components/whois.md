# `<vt-whois>`

`<vt-whois>` shows a WHOIS answer two ways. The **Details** view lays it out: the domain or the network, the registrar, the dates with what is left before expiry, the EPP statuses explained, the name servers and DNSSEC, the contacts with the flag of their country, the abuse contact, the RPSL objects of the RIRs, and findings. The **Terminal** view shows the answer as `whois` printed it, with line numbers, keys, comments and each server's answer set apart.

```html
<vt-whois variant="full">
  <template>
Domain Name: EXAMPLE.COM
Registrar: Example Registrar, LLC
Creation Date: 1995-08-14T04:00:00Z
Registry Expiry Date: 2027-08-13T04:00:00Z
Domain Status: clientTransferProhibited https://icann.org/epp#clientTransferProhibited
Name Server: A.IANA-SERVERS.NET
DNSSEC: signedDelegation
  </template>
</vt-whois>
```

Nothing is queried: the element reads only the text it is given.

**Nothing is lost.** Every line of the answer stays visible in the Details view: a field the summary does not use is listed under **Other fields** with its line number, a field of a contact stays on its card, an RPSL object is shown whole, and comments, notices and terms of use are under **Notices and terms**.

## Variants

| Feature      | `simple` (default) | `full` |
| ------------ | ------------------ | ------ |
| `tabs`       | on                 | on     |
| `header`     | off                | on     |
| `dot`        | off                | on     |
| `copy`       | off                | on     |
| `fullscreen` | off                | on     |

## Input

- **Text**: the output of `whois`, in any of these formats:
  - the ICANN format of gTLD registries and registrars (`Domain Name:`, `Registrar Abuse Contact Email:`, `>>> Last update of WHOIS database <<<`);
  - ccTLD formats: indented sections (`Registrar:` with lines under it), `[Section]` headers, `[Key] value` lines, `Key......: value`;
  - RIR objects (RIPE, APNIC, AFRINIC, LACNIC, ARIN): `inetnum`, `inet6num`, `NetRange`, `aut-num`, `route`, `organisation`, `person`, `role`, `irt`…;
  - several answers in a row, as `whois` prints them when it follows a referral (`# whois.example`, `[Querying whois.example]`).
- **JSON** with `json` or `data`: RDAP (RFC 9083) for a domain, an IP network, an autonomous system or an entity, written out as WHOIS lines (every member is kept: events, status, name servers with their addresses, DS records, entities with their vCard, remarks and notices); or `{ whois }`, `{ raw }`, `{ text }` with the answer as a string.

## Details view

| Section           | Shown                                                                                                                                   |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Summary           | The domain, network or AS; registrar or holder with its IANA ID; country with its flag; registrar website; WHOIS server; abuse contact. |
| Findings          | See below.                                                                                                                              |
| Dates             | Created, updated, expires and database updated, in the interface language, with "in 3 months" or "6 years ago", and the period bar.     |
| Network           | Range, prefixes, name, type (explained), origin AS and parent, for IP and AS answers.                                                   |
| Statuses          | Each EPP or RIR status with what it means: locks in green, pending operations in orange, holds and deletion in red.                     |
| Name servers      | Each server with its addresses, and DNSSEC signed or not with the DS data.                                                              |
| Contacts          | Registrant, administrative, technical, billing, abuse, and RPSL persons and roles: name, organization, address, country, phone, email.  |
| Objects           | RPSL objects other than contacts, with every field.                                                                                     |
| Other fields      | Every field read by none of the above, with its section and line number.                                                                |
| Answers           | The servers that answered, when there are several.                                                                                      |
| Notices and terms | Comments and sentences, folded, with their line numbers.                                                                                |

Values that hide personal data ("REDACTED FOR PRIVACY", "Data protected", "Please query the RDDS service…") are shown as **Hidden for privacy**, with the server's words in a tooltip.

## Checks

| Finding        | Level   | Shown when                                                           |
| -------------- | ------- | -------------------------------------------------------------------- |
| Expired        | Problem | The expiry date is past.                                             |
| Very young     | Problem | A domain registered less than 30 days ago: often a sign of phishing. |
| On hold        | Problem | `clientHold` or `serverHold`: the domain is not in the DNS.          |
| Being deleted  | Problem | `pendingDelete` or `redemptionPeriod`.                               |
| Expires soon   | Warning | Within 30 days.                                                      |
| Recent         | Warning | A domain registered less than 180 days ago.                          |
| Not found      | Note    | The server has no record: the name may be free.                      |
| No lock        | Note    | No transfer lock among the statuses.                                 |
| Not signed     | Note    | DNSSEC unsigned.                                                     |
| Hidden details | Note    | Some contact details are redacted.                                   |

`checks="false"` hides the findings.

## Attributes

| Attribute | Values                  | Default   | Description                                           |
| --------- | ----------------------- | --------- | ----------------------------------------------------- |
| `view`    | `details` \| `terminal` | `details` | The view shown first.                                 |
| `checks`  | boolean                 | on        | Findings about expiry, age, holds and locks.          |
| `notices` | boolean                 | on        | The notices and terms at the end of the Details view. |

The shared attributes (`variant`, `theme`, `src`, `json`, `label`, `copy`, `mode`…) are described in [common attributes](../common-attributes.md).

## Properties

| Property   | Type       | Description                                                                                                                               |
| ---------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `content`  | `string`   | The WHOIS answer.                                                                                                                         |
| `view`     | `string`   | `details` or `terminal`.                                                                                                                  |
| `whois`    | `object`   | Read-only: `{ kind, object, registrar, created, updated, expires, statuses, nameServers, dnssec, contacts, network, entries, notices… }`. |
| `findings` | `object[]` | Read-only: `{ id, level, params }`, most severe first.                                                                                    |

## Events

| Event           | Detail               | When                                 |
| --------------- | -------------------- | ------------------------------------ |
| `vt-ready`      | `{ type: "whois" }`  | The answer is rendered.              |
| `vt-copy`       | `{ text }`           | The answer is copied as it was.      |
| `vt-tab-change` | `{ tab }`            | The view changed.                    |
| `vt-error`      | `{ message, cause }` | Loading failed or content too large. |

## CSS parts

| Part           | Element                                |
| -------------- | -------------------------------------- |
| `summary`      | The name, its kind and the main facts. |
| `findings`     | The list of findings.                  |
| `dates`        | The dates and the registration period. |
| `statuses`     | The statuses.                          |
| `name-servers` | The name servers and DNSSEC.           |
| `contacts`     | The contacts.                          |
| `objects`      | The RPSL objects.                      |
| `other`        | The fields not used by the summary.    |
| `notices`      | Comments, notices and terms.           |
| `terminal`     | The answer as printed.                 |

## Accessibility

The two views are tabs (arrow keys, Home, End). Each section has a heading; facts, dates and contacts are definition lists; tables have column and row headers. Findings have their level in words with an icon. Flags are decorative: the country name is written next to them. The period bar has its percentage as its accessible name.

## Security

Every key and value is inserted as text. URLs in the answer are not links, and nothing is queried or fetched. At most 20,000 lines are read. The period bar's width is set through CSSOM.
