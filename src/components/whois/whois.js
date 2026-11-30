// @ts-check
/**
 * WHOIS answers read into lines and fields, then into a summary: the domain or the network,
 * the registrar, the dates, the EPP statuses, the name servers, DNSSEC, the contacts and the
 * abuse contact. Every line of the answer is kept: a field the summary does not use stays in
 * the list of other fields, a comment or a sentence in the notices. Nothing is resolved.
 *
 * Read: the ICANN format of gTLD registries and registrars, ccTLD formats (indented sections
 * as at Nominet, `[Section]` headers as at DENIC, `[Key] value` as at JPRS, `key.......: value`),
 * RIR objects (RIPE, APNIC, AFRINIC, LACNIC, ARIN) and several answers in a row, as
 * `whois` prints them when it follows a referral.
 *
 * @module components/whois/whois
 */

/**
 * @typedef {'field' | 'comment' | 'text' | 'blank' | 'server'} LineKind
 * @typedef {{ n: number, kind: LineKind, raw: string, key?: string, value?: string }} Line
 * @typedef {{ id: number, key: string, group: string, value: string, line: number, source: number, record: number }} Entry
 * @typedef {{ id: number, server: string, first: number }} Source
 * @typedef {{ id: number, source: number, kind: string, title: string, entries: Entry[] }} WhoisRecord
 * @typedef {{ text: string, line: number, source: number }} Notice
 * @typedef {{ name: string, organization: string, street: string[], city: string, state: string, postal: string, country: string, phone: string, fax: string, email: string, handle: string, redacted: boolean, entries: Entry[] }} Contact
 * @typedef {{ value: string, raw: string, time: number | null, entry: Entry }} WhoisDate
 * @typedef {{ code: string, url: string, raw: string }} Status
 * @typedef {'bad' | 'warn' | 'info'} Level
 * @typedef {{ id: string, level: Level, params?: Record<string, string | number> }} Finding
 * @typedef {{
 *   kind: 'domain' | 'network' | 'asn' | 'unknown',
 *   lines: Line[],
 *   entries: Entry[],
 *   sources: Source[],
 *   records: WhoisRecord[],
 *   notices: Notice[],
 *   object: string,
 *   handle: string,
 *   registrar: string,
 *   registrarId: string,
 *   registrarUrl: string,
 *   whoisServer: string,
 *   registry: string,
 *   created: WhoisDate | null,
 *   updated: WhoisDate | null,
 *   expires: WhoisDate | null,
 *   dbUpdated: WhoisDate | null,
 *   statuses: Status[],
 *   nameServers: { name: string, addresses: string[] }[],
 *   dnssec: string,
 *   signed: boolean | null,
 *   country: string,
 *   abuse: { email: string, phone: string },
 *   contacts: { role: string, contact: Contact }[],
 *   network: { range: string, cidr: string[], name: string, type: string, origin: string[], parent: string },
 *   used: Set<number>,
 *   notFound: boolean,
 * }} Whois
 */

/** Most lines read; the rest is cut. */
export const MAX_LINES = 20000;

/** Longest key read as a field. */
const MAX_KEY = 60;

/** RPSL and ARIN object classes: a record that starts with one of them is that object. */
const OBJECTS = new Set([
  'inetnum', 'inet6num', 'autnum', 'asblock', 'route', 'route6', 'person', 'role', 'organisation',
  'organization', 'irt', 'mntner', 'domain', 'asset', 'routeset', 'filterset', 'peeringset',
  'rtrset', 'keycert', 'poeticform', 'poem', 'netrange', 'orgname', 'orgabusehandle',
  'orgtechhandle', 'orgnochandle', 'orgroutinghandle', 'orgdnshandle', 'rabusehandle',
  'rtechhandle', 'rnochandle', 'asnumber', 'owner', 'aut-num',
]); // prettier-ignore

/** Contact roles, from the prefix of a key or a section. */
const ROLES = /** @type {const} */ ([
  ['registrant', /^(?:registrant|holder|owner|titulaire|domainholder|registrantcontact)/],
  ['admin', /^(?:admin(?:istrative)?|adminc|admc)/],
  ['tech', /^(?:tech(?:nical)?|techc)/],
  ['billing', /^(?:billing|billingc|bill)/],
  ['abuse', /^(?:abuse|abusec|orgabuse|rabuse)/],
  ['zone', /^(?:zone|zonec)/],
]);

/** Contact parts, from the end of a key. */
const CONTACT_PARTS = /** @type {const} */ ([
  ['email', /(?:email|e-?mail|mail|emailaddress)$/],
  ['phone', /(?:phone|telephone|tel|phonenumber)$/],
  ['phoneExt', /(?:phoneext|phoneextension)$/],
  ['fax', /(?:fax|faxno|faxnumber|facsimile)$/],
  ['faxExt', /(?:faxext)$/],
  ['organization', /(?:organi[sz]ation|org|orgname|company)$/],
  ['street', /(?:street\d?|address\d?|addr|streetaddress)$/],
  ['city', /(?:city|town)$/],
  ['state', /(?:state|province|stateprovince|region)$/],
  ['postal', /(?:postalcode|postcode|zip|zipcode)$/],
  ['country', /(?:country|countrycode|cc)$/],
  ['handle', /(?:id|handle|nichandle)$/],
  ['name', /(?:name|contactname|person)$/],
]);

/** Values that hide personal data. */
const REDACTED = /redacted|not\s+disclosed|withheld|data\s+protected|privacy|non-public|not\s+available\s+from\s+registry|gdpr|statutory\s+masking|please\s+query\s+the\s+rdds|contact\s+privacy/i; // prettier-ignore

/** Answers that say the name is free or unknown. */
const NOT_FOUND = /^(?:no\s+match|not\s+found|no\s+data\s+found|no\s+entries\s+found|no\s+object\s+found|object\s+does\s+not\s+exist|domain\s+not\s+found|status:\s*(?:free|available)|the\s+queried\s+object\s+does\s+not\s+exist|%\s*no\s+entries)/i; // prettier-ignore

/**
 * A key reduced to letters and digits, lowercase: `Registrar Abuse Contact Email` →
 * `registrarabusecontactemail`.
 *
 * @param {string} key
 */
export function norm(key) {
  return key.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Reads one line as a field, if it is one.
 *
 * @param {string} line
 * @returns {{ key: string, value: string, indent: number } | null}
 */
export function readField(line) {
  const indent = line.length - line.trimStart().length;
  const body = line.trim();
  // `>>> Last update of WHOIS database: 2026-11-30T08:00:00Z <<<`
  const banner = /^>>>\s*(.+?):\s*(.*?)\s*<<<$/.exec(body);
  if (banner) return { key: banner[1], value: banner[2], indent };
  // `a. [Domain Name]   EXAMPLE.JP` (JPRS)
  const bracket = /^(?:[a-z]\.\s*)?\[([^\]]{1,60})\]\s+(\S.*)$/i.exec(body);
  if (bracket) return { key: bracket[1].trim(), value: bracket[2].trim(), indent };
  // `Key: value`, `Key.....: value`, `key:value` (RPSL)
  const m = /^([^:]{1,80}?)[.\s]*:(?:\s+|$)(.*)$/.exec(body) ?? /^([A-Za-z][\w-]{0,40}):(\S.*)$/.exec(body); // prettier-ignore
  if (!m) return null;
  const key = m[1].replace(/\.{2,}$/, '').trim();
  const value = m[2].trim();
  if (!key || key.length > MAX_KEY) return null;
  // A URL or a time is not a key; neither is a sentence.
  if (/^(?:https?|ftp|mailto)$/i.test(key) && value.startsWith('//')) return null;
  if (/^\d{1,2}$/.test(key)) return null;
  if (key.split(/\s+/).length > 7) return null;
  if (/[.!?;]$/.test(key)) return null;
  return { key, value, indent };
}

/**
 * A comment line: `%`, `#` or `;` at the start.
 *
 * @param {string} body - The trimmed line.
 */
function isComment(body) {
  return /^[%#;]/.test(body);
}

/**
 * The WHOIS server named by a line, when the line starts a new answer: `# whois.example`,
 * `[Querying whois.example]`, `[whois.example]`, `Querying whois.example...`.
 *
 * @param {string} body
 * @returns {string}
 */
function serverOf(body) {
  const m =
    /^#\s*((?:whois|rdap)\.[\w.-]+\.[a-z]{2,})\s*$/i.exec(body) ??
    /^\[(?:querying\s+)?((?:whois|rdap)?[\w.-]*\.[a-z]{2,})\]$/i.exec(body) ??
    /^(?:querying|redirecting to)\s+((?:whois|rdap)\.[\w.-]+\.[a-z]{2,})(?:\s+for.*)?\.{0,3}$/i.exec(body); // prettier-ignore
  return m ? m[1].toLowerCase() : '';
}

/**
 * Reads a WHOIS answer into lines, entries, records and notices.
 *
 * @param {string} text
 * @returns {Pick<Whois, 'lines' | 'entries' | 'sources' | 'records' | 'notices'>}
 */
export function readLines(text) {
  const rawLines = text.replace(/\r\n?/g, '\n').split('\n').slice(0, MAX_LINES);
  /** @type {Line[]} */
  const lines = [];
  /** @type {Entry[]} */
  const entries = [];
  /** @type {Source[]} */
  const sources = [{ id: 0, server: '', first: 1 }];
  /** @type {WhoisRecord[]} */
  const records = [];
  /** @type {Notice[]} */
  const notices = [];
  /** @type {WhoisRecord | null} */
  let record = null;
  /** A key with no value on its line: the indented lines under it belong to it. */
  /** @type {{ key: string, indent: number } | null} */
  let heading = null;
  /** `[Tech-C]`: a group for the fields under it, up to a blank line. */
  let section = '';
  let source = 0;
  /** Legal text: once a notice starts, its lines with colons stay text up to a blank line. */
  let prose = false;

  /** @param {string} key @param {string} group @param {string} value @param {number} n */
  const add = (key, group, value, n) => {
    if (!record) {
      record = { id: records.length, source, kind: '', title: '', entries: [] };
      const k = norm(key);
      if (OBJECTS.has(k)) {
        record.kind = k;
        record.title = value;
      }
      records.push(record);
    }
    const entry = { id: entries.length, key, group, value, line: n, source, record: record.id };
    entries.push(entry);
    record.entries.push(entry);
    return entry;
  };

  rawLines.forEach((raw, i) => {
    const n = i + 1;
    const body = raw.trim();
    if (!body) {
      lines.push({ n, kind: 'blank', raw });
      record = null;
      heading = null;
      section = '';
      prose = false;
      return;
    }
    const server = serverOf(body);
    if (server) {
      lines.push({ n, kind: 'server', raw });
      source = sources.length;
      sources.push({ id: source, server, first: n });
      record = null;
      heading = null;
      return;
    }
    if (isComment(body)) {
      lines.push({ n, kind: 'comment', raw });
      const textPart = body.replace(/^[%#;]+\s?/, '');
      if (textPart.trim()) notices.push({ text: textPart, line: n, source });
      return;
    }
    const sectionHeader = /^\[([^\]]{1,60})\]$/.exec(body);
    if (sectionHeader) {
      lines.push({ n, kind: 'field', raw, key: sectionHeader[1], value: '' });
      section = sectionHeader[1];
      record = null;
      heading = null;
      return;
    }
    const indent = raw.length - raw.trimStart().length;
    // Under a heading: a deeper line is its value, or a field of its group.
    if (heading && indent > heading.indent) {
      const sub = prose ? null : readField(raw);
      if (sub && sub.value) {
        lines.push({ n, kind: 'field', raw, key: sub.key, value: sub.value });
        add(sub.key, heading.key, sub.value, n);
      } else {
        lines.push({ n, kind: 'field', raw, value: body });
        add(heading.key, section, body, n);
      }
      return;
    }
    heading = null;
    const field = prose ? null : readField(raw);
    if (!field) {
      lines.push({ n, kind: 'text', raw });
      notices.push({ text: body, line: n, source });
      if (body.length > 60) prose = true;
      return;
    }
    // `NOTICE: The expiration date displayed…`: a sentence, not a field.
    if (
      field.value.length > 90 &&
      /\s/.test(field.value) &&
      /^(?:notice|terms|terms of use|disclaimer|note|legal|copyright|access|by submitting|for more information)/i.test(
        field.key,
      )
    ) {
      // prettier-ignore
      lines.push({ n, kind: 'text', raw });
      notices.push({ text: body, line: n, source });
      prose = true;
      return;
    }
    lines.push({ n, kind: 'field', raw, key: field.key, value: field.value });
    if (!field.value) {
      heading = { key: field.key, indent };
      // An RPSL field may be empty: keep it, so nothing is lost.
      const next = rawLines[i + 1] ?? '';
      const nextIndent = next.length - next.trimStart().length;
      if (!next.trim() || nextIndent <= indent) add(field.key, section, '', n);
      return;
    }
    // RPSL continuation: `+` or a deeper line right under a field adds to it.
    add(field.key, section, field.value, n);
  });
  // RPSL continuation lines (`+`) read as text after a field: join them to it.
  return { lines, entries, sources, records, notices };
}

// ---------------------------------------------------------------- dates

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/**
 * A date as WHOIS servers write it, in milliseconds since 1970 (UTC), or `null`.
 * ISO 8601, `2026-11-30 08:00:00`, `2026.11.30`, `2026/11/30`, `30-Nov-2026`,
 * `30.11.2026`, `20261130`, `Mon Nov 30 08:00:00 GMT 2026`.
 *
 * @param {string} value
 * @returns {number | null}
 */
export function parseDate(value) {
  const v = value.trim();
  let m = /^(\d{4})[-./](\d{1,2})[-./](\d{1,2})(?:[T\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?\s*(Z|[+-]\d{2}:?\d{2}|UTC|GMT)?)?/i.exec(v); // prettier-ignore
  if (m) {
    const zone = m[7] && !/^(?:z|utc|gmt)$/i.test(m[7]) ? m[7] : 'Z';
    const iso = `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}T${(m[4] ?? '00').padStart(2, '0')}:${m[5] ?? '00'}:${m[6] ?? '00'}${zone.length === 5 ? `${zone.slice(0, 3)}:${zone.slice(3)}` : zone}`; // prettier-ignore
    const time = Date.parse(iso);
    return Number.isNaN(time) ? null : time;
  }
  m = /^(\d{1,2})[-\s.]([a-z]{3})[a-z]*[-\s.,]+(\d{4})/i.exec(v);
  if (m) {
    const month = MONTHS.indexOf(m[2].toLowerCase());
    return month < 0 ? null : Date.UTC(Number(m[3]), month, Number(m[1]));
  }
  m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/.exec(v);
  if (m) return Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  m = /^(\d{4})(\d{2})(\d{2})(?:\d{6})?$/.exec(v);
  if (m) return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  m = /^(?:[a-z]{3},?\s+)?([a-z]{3})[a-z]*\s+(\d{1,2}),?\s+(?:(\d{1,2}:\d{2}:\d{2})\s+(?:[A-Z]{2,5}\s+)?)?(\d{4})/i.exec(v); // prettier-ignore
  if (m) {
    const month = MONTHS.indexOf(m[1].toLowerCase());
    if (month < 0) return null;
    const [hh, mm, ss] = (m[3] ?? '0:0:0').split(':').map(Number);
    return Date.UTC(Number(m[4]), month, Number(m[2]), hh, mm, ss);
  }
  return null;
}

// ---------------------------------------------------------------- summary

/** Field keys (normalized) of each part of the summary, by priority. */
const KEYS = {
  domain: [
    'domainname',
    'domain',
    'dominio',
    'nomdedomaine',
    'domainnameascii',
    'query',
    'ldhname',
  ],
  handle: ['registrydomainid', 'domainid', 'roid', 'handle', 'nichdl', 'nichandle'],
  registrar: ['registrar', 'registrarname', 'sponsoringregistrar', 'registrarorganization', 'registrarorganisation', 'sponsoringregistrarorganization', 'registrarcompany', 'registrarnamevalue'], // prettier-ignore
  registrarId: ['registrarianaid', 'sponsoringregistrarianaid', 'registrarid', 'ianaid'],
  registrarUrl: ['registrarurl', 'referralurl', 'registrarwebsite', 'url', 'www'],
  whoisServer: ['registrarwhoisserver', 'whoisserver', 'port43whoisserver', 'whois', 'refer', 'referralserver', 'resourcelink'], // prettier-ignore
  registry: ['source', 'registry', 'registryoperator'],
  created: ['creationdate', 'created', 'createdon', 'createddate', 'registered', 'registeredon', 'registrationdate', 'registrationtime', 'domainregistrationdate', 'regdate', 'domaincreatedate', 'firstregistrationdate', 'dateofregistration', 'activated', 'registeredsince'], // prettier-ignore
  updated: ['updateddate', 'lastupdated', 'lastmodified', 'updated', 'changed', 'lastupdatedon', 'modified', 'domainlastupdateddate', 'lastupdate', 'modifieddate', 'updatedate', 'lastchanged'], // prettier-ignore
  expires: ['registryexpirydate', 'registrarregistrationexpirationdate', 'expirationdate', 'expirydate', 'expiry', 'expires', 'expireson', 'expire', 'paidtill', 'renewaldate', 'domainexpirationdate', 'validity', 'validuntil', 'expirationtime', 'domainexpiredate', 'renewalday'], // prettier-ignore
  dbUpdated: ['lastupdateofwhoisdatabase', 'lastupdateofrdapdatabase', 'lastupdateofthewhoisdatabase'], // prettier-ignore
  status: ['domainstatus', 'status', 'state', 'eppstatus', 'registrationstatus', 'flags'],
  nameServer: ['nameserver', 'nameservers', 'nserver', 'nsserver', 'ns', 'dns', 'hostname', 'nameserverhostname', 'nameserversinlistedorder', 'primaryserver', 'secondaryserver'], // prettier-ignore
  dnssec: ['dnssec', 'signingkey', 'dsrecord', 'dsrdata', 'dnskey', 'secdns', 'dnssecsigned'],
  country: ['country', 'registrantcountry', 'countrycode'],
  abuseEmail: ['registrarabusecontactemail', 'abusemailbox', 'orgabuseemail', 'abuseemail', 'abusecontactemail', 'rabuseemail'], // prettier-ignore
  abusePhone: ['registrarabusecontactphone', 'orgabusephone', 'abusephone', 'rabusephone'],
  range: ['inetnum', 'inet6num', 'netrange', 'iprange', 'network', 'ipnetwork'],
  cidr: ['cidr', 'route', 'route6', 'prefix'],
  netName: ['netname', 'networkname', 'asname', 'name'],
  netType: ['nettype', 'status', 'type'],
  origin: ['originas', 'origin', 'autnum', 'asnumber', 'aut-num'],
  parent: ['parent'],
  owner: ['orgname', 'orgname', 'organization', 'organisation', 'owner', 'descr', 'org', 'customer', 'custname'], // prettier-ignore
};

/** Keys that are only contacts' handles in RPSL objects. */
const HANDLE_REFS = new Set(['adminc', 'techc', 'abusec', 'zonec', 'mntby', 'mntlower', 'mntroutes', 'mntref', 'mntirt', 'mntdomains', 'orgtechref', 'orgabuseref']); // prettier-ignore

/**
 * Whether a value is a placeholder for personal data.
 *
 * @param {string} value
 */
export function isRedacted(value) {
  return REDACTED.test(value);
}

/**
 * An EPP status (`clientTransferProhibited https://icann.org/epp#clientTransferProhibited`)
 * split into its code and URL.
 *
 * @param {string} raw
 * @returns {Status[]}
 */
export function parseStatus(raw) {
  const url = /\(?\s*(https?:\/\/\S+?)\s*\)?$/.exec(raw)?.[1] ?? '';
  const rest = raw.replace(/\(?\s*https?:\/\/\S+\s*\)?$/, '').trim();
  // `ACTIVE, OK` or `clientDeleteProhibited clientTransferProhibited`
  const words = rest
    .split(/\s*,\s*|\s+(?=[a-z]+[A-Z])/)
    .map((w) => w.trim())
    .filter(Boolean);
  if (!words.length) return [];
  if (words.length > 1 && words.some((w) => /\s/.test(w))) return [{ code: rest, url, raw }];
  return words.map((code) => ({ code, url: words.length === 1 ? url : '', raw }));
}

/**
 * The key of an EPP status in the strings, when it is a known one: `clientHold` →
 * `clienthold`.
 *
 * @param {string} code
 * @returns {string}
 */
export function statusKey(code) {
  const k = norm(code);
  return EPP.has(k) ? k : '';
}

/** EPP statuses (RFC 5731, RFC 3915) and RDAP statuses that have an explanation. */
export const EPP = new Set([
  'ok', 'active', 'inactive', 'addperiod', 'autorenewperiod', 'renewperiod', 'transferperiod',
  'redemptionperiod', 'pendingcreate', 'pendingdelete', 'pendingrenew', 'pendingrestore',
  'pendingtransfer', 'pendingupdate', 'clientdeleteprohibited', 'clienthold',
  'clientrenewprohibited', 'clienttransferprohibited', 'clientupdateprohibited',
  'serverdeleteprohibited', 'serverhold', 'serverrenewprohibited', 'servertransferprohibited',
  'serverupdateprohibited', 'locked', 'transferprohibited', 'deleteprohibited',
  'updateprohibited', 'renewprohibited', 'associated', 'removed', 'obscured', 'validated',
  'proxy', 'private', 'reserved', 'allocated', 'assigned', 'allocatedpa', 'allocatedpi',
  'assignedpa', 'assignedpi', 'subassignedpa', 'legacy', 'lirpartitionedpa', 'aggregatedbylir',
]); // prettier-ignore

/**
 * Contacts from keys with a role prefix (`Registrant Email`, `Tech Name`), from sections
 * (`[Tech-C]`, `Registrant:` with indented lines) and from RPSL `person` and `role`
 * objects.
 *
 * @param {Entry[]} entries
 * @param {WhoisRecord[]} records
 * @returns {{ list: { role: string, contact: Contact }[], used: Set<number> }}
 */
export function readContacts(entries, records) {
  /** @type {Map<string, Contact>} */
  const byRole = new Map();
  /** @type {Set<number>} */
  const used = new Set();
  /** @param {string} role */
  const contactOf = (role) => {
    let c = byRole.get(role);
    if (!c) {
      c = { name: '', organization: '', street: [], city: '', state: '', postal: '', country: '', phone: '', fax: '', email: '', handle: '', redacted: false, entries: [] }; // prettier-ignore
      byRole.set(role, c);
    }
    return c;
  };
  /**
   * @param {Contact} c
   * @param {string} part
   * @param {Entry} e
   */
  const put = (c, part, e) => {
    const value = e.value;
    c.entries.push(e);
    used.add(e.id);
    if (!value) return;
    if (isRedacted(value)) c.redacted = true;
    if (part === 'street') c.street.push(value);
    else if (part === 'phoneExt' || part === 'faxExt') {
      const target = part === 'phoneExt' ? 'phone' : 'fax';
      if (c[target]) c[target] += ` ext. ${value}`;
    } else if (part in c) {
      const key = /** @type {'name'} */ (part);
      if (!c[key]) c[key] = value;
      else if (key === 'name' || key === 'organization') c.street.push(value);
    }
  };
  const objectRecords = new Set(records.filter((r) => r.kind).map((r) => r.id));
  for (const e of entries) {
    // RPSL objects are read whole below.
    if (objectRecords.has(e.record)) continue;
    const groupKey = norm(e.group);
    const key = norm(e.key);
    const role = ROLES.find(([, re]) => re.test(key))?.[0] ?? ROLES.find(([, re]) => re.test(groupKey))?.[0]; // prettier-ignore
    if (!role) continue;
    // In RPSL, `admin-c: XX1-RIPE` is a reference, read with the person object.
    if (HANDLE_REFS.has(key)) continue;
    // `Registrar Abuse Contact Email` is the registrar's, not a contact block.
    if (key.startsWith('registrar')) continue;
    const rolePrefix = ROLES.find(([r]) => r === role)?.[1];
    const fromKey = rolePrefix?.test(key) ?? false;
    const rest = fromKey ? key.replace(/** @type {RegExp} */ (rolePrefix), '').replace(/^contact(?=[a-z])/, '') : key; // prettier-ignore
    if (!rest) {
      // `Registrant: Jane Doe` or a section heading `Registrant:` with lines under it.
      const c = contactOf(role);
      if (e.group && norm(e.group) === key) put(c, c.name ? 'street' : 'name', e);
      else put(c, c.name ? (c.organization ? 'street' : 'organization') : 'name', e);
      continue;
    }
    const part = CONTACT_PARTS.find(([, re]) => re.test(rest))?.[0];
    if (!part) {
      // Unknown part of a contact: kept with it.
      const c = contactOf(role);
      c.entries.push(e);
      used.add(e.id);
      if (isRedacted(e.value)) c.redacted = true;
      continue;
    }
    put(contactOf(role), part, e);
  }
  // RPSL person / role objects, ARIN Org*Handle objects.
  for (const r of records) {
    if (!['person', 'role', 'orgabusehandle', 'orgtechhandle', 'orgnochandle', 'orgroutinghandle', 'orgdnshandle', 'rabusehandle', 'rtechhandle', 'rnochandle', 'irt'].includes(r.kind)) continue; // prettier-ignore
    const roleName = r.kind.includes('abuse') || r.kind === 'irt' || r.entries.some((e) => norm(e.key) === 'abusemailbox') ? 'abuse' : r.kind.includes('tech') ? 'tech' : r.kind.includes('noc') ? 'noc' : r.kind === 'role' ? 'role' : 'person'; // prettier-ignore
    const c = contactOf(`${roleName}:${r.title}`);
    for (const e of r.entries) {
      const key = norm(e.key).replace(/^(?:orgabuse|orgtech|orgnoc|orgrouting|orgdns|rabuse|rtech|rnoc)/, ''); // prettier-ignore
      if (key === r.kind || key === 'person' || key === 'role' || key === 'irt' || key === 'handle')
        put(c, key === 'handle' ? 'handle' : 'name', e); // prettier-ignore
      else if (key === 'nichdl') put(c, 'handle', e);
      else if (key === 'abusemailbox') put(c, 'email', e);
      else {
        const part = CONTACT_PARTS.find(([, re]) => re.test(key))?.[0];
        if (part && part !== 'handle' && part !== 'name') put(c, part, e);
      }
    }
  }
  return { list: [...byRole].map(([role, contact]) => ({ role, contact })).filter(({ contact }) => contact.entries.length), used }; // prettier-ignore
}

/**
 * Reads a WHOIS answer.
 *
 * @param {string} text
 * @returns {Whois}
 */
export function parseWhois(text) {
  const read = readLines(text);
  const { entries, records } = read;
  /** @type {Set<number>} */
  const used = new Set();
  /** @param {string} name */
  const keyed = (name) => {
    const keys = KEYS[/** @type {keyof typeof KEYS} */ (name)];
    return entries.filter((e) => keys.includes(norm(e.key)) || (keys.includes(norm(`${e.group}${e.key}`)) && e.group)); // prettier-ignore
  };
  /**
   * The first useful value of a field; every entry of it is marked as used.
   *
   * @param {string} name
   * @param {(e: Entry) => boolean} [accept]
   */
  const first = (name, accept = () => true) => {
    const found = keyed(name).filter((e) => e.value && accept(e));
    const best = found.find((e) => !isRedacted(e.value)) ?? found[0];
    if (best)
      for (const e of found) if (e.value.toLowerCase() === best.value.toLowerCase()) used.add(e.id);
    return best?.value ?? '';
  };
  /** @param {string} name @returns {WhoisDate | null} */
  const date = (name) => {
    const found = keyed(name).filter((e) => e.value);
    for (const e of found) used.add(e.id);
    const best = found.find((e) => parseDate(e.value) !== null) ?? found[0];
    if (!best) return null;
    // `changed: hostmaster@example.net 20240101` (old RPSL): the date is at the end.
    const value = best.value.replace(/^\S+@\S+\s+/, '');
    return { value, raw: best.value, time: parseDate(value), entry: best };
  };

  const isRpsl = records.some((r) => r.kind && r.kind !== 'domain');
  const networkRecord = records.find((r) => ['inetnum', 'inet6num', 'netrange'].includes(r.kind));
  const asnRecord = records.find((r) => ['autnum', 'aut-num', 'asnumber', 'asblock'].includes(r.kind)); // prettier-ignore
  const kind = networkRecord ? 'network' : asnRecord ? 'asn' : keyed('domain').length ? 'domain' : isRpsl ? 'network' : 'unknown'; // prettier-ignore

  // Network fields come from the network record only, so the `status` or `name` of a
  // person is not taken for the network's.
  /** @param {string} name @param {WhoisRecord | undefined} record */
  const fromRecord = (name, record) => {
    if (!record) return '';
    const keys = KEYS[/** @type {keyof typeof KEYS} */ (name)];
    const e = record.entries.find((x) => keys.includes(norm(x.key)) && x.value);
    if (e) used.add(e.id);
    return e?.value ?? '';
  };
  /** @param {string} name @param {WhoisRecord | undefined} record */
  const allFromRecord = (name, record) => {
    if (!record) return [];
    const keys = KEYS[/** @type {keyof typeof KEYS} */ (name)];
    const found = record.entries.filter((x) => keys.includes(norm(x.key)) && x.value);
    for (const e of found) used.add(e.id);
    return found.map((e) => e.value);
  };

  const main = networkRecord ?? asnRecord;
  const object = kind === 'domain' ? first('domain').toLowerCase() : main ? main.title : '';
  if (main?.entries[0]) used.add(main.entries[0].id);

  // Statuses: every value, split into EPP codes.
  /** @type {Status[]} */
  const statuses = [];
  if (kind === 'domain' || kind === 'unknown') {
    for (const e of keyed('status')) {
      if (!e.value || (isRpsl && e.record !== records.find((r) => !r.kind || r.kind === 'domain')?.id)) continue; // prettier-ignore
      used.add(e.id);
      for (const s of parseStatus(e.value)) if (!statuses.some((x) => norm(x.code) === norm(s.code))) statuses.push(s); // prettier-ignore
    }
  }

  // Name servers: `ns1.example.net 192.0.2.1`, `ns1.example.net, ns2.example.net`.
  /** @type {{ name: string, addresses: string[] }[]} */
  const nameServers = [];
  for (const e of keyed('nameServer')) {
    if (!e.value) continue;
    if (kind !== 'domain' && kind !== 'unknown' && e.record !== records.find((r) => r.kind === 'domain')?.id) continue; // prettier-ignore
    used.add(e.id);
    for (const item of e.value.split(/\s*,\s*(?=[a-z0-9-]+\.)/i)) {
      const [name, ...addresses] = item.trim().split(/\s+/);
      if (!name || /^(?:no|none|not)$/i.test(name)) continue;
      const host = name.replace(/\.$/, '').toLowerCase();
      const known = nameServers.find((ns) => ns.name === host);
      const ips = addresses.map((a) => a.replace(/[()[\],]/g, '')).filter(Boolean);
      if (known) known.addresses.push(...ips.filter((ip) => !known.addresses.includes(ip)));
      else nameServers.push({ name: host, addresses: ips });
    }
  }

  const dnssec = first('dnssec');
  for (const e of keyed('dnssec')) used.add(e.id);
  const signed = !dnssec
    ? null
    : /^(?:unsigned|no|false|inactive|not\s+signed|unsigned\s+delegation)/i.test(dnssec)
      ? false
      : /^(?:signed|yes|true|active|signeddelegation|signed\s+delegation)/i.test(dnssec) || keyed('dnssec').some((e) => /^(?:ds|dnskey|dsrecord|dsrdata|signingkey)$/.test(norm(e.key)) && e.value) // prettier-ignore
        ? true
        : null;

  const contacts = readContacts(entries, records);
  for (const id of contacts.used) used.add(id);

  const abuseContact = contacts.list.find(({ role }) => role === 'abuse' || role.startsWith('abuse:'))?.contact; // prettier-ignore
  const abuse = {
    email: first('abuseEmail') || abuseContact?.email || '',
    phone: first('abusePhone') || abuseContact?.phone || '',
  };

  const routes = records.filter((r) => r.kind === 'route' || r.kind === 'route6');
  const registrar = first('registrar', (e) => !/^(?:url|whois|iana)/.test(norm(e.key).replace(/^registrar/, '')) && !/^https?:/i.test(e.value)); // prettier-ignore
  const network = {
    range: fromRecord('range', networkRecord),
    cidr: [...allFromRecord('cidr', networkRecord), ...routes.flatMap((r) => allFromRecord('cidr', r))].filter((v, i, a) => a.indexOf(v) === i), // prettier-ignore
    name: fromRecord('netName', main),
    type: fromRecord('netType', networkRecord),
    origin: [...allFromRecord('origin', networkRecord), ...routes.flatMap((r) => allFromRecord('origin', r))].filter((v, i, a) => a.indexOf(v) === i), // prettier-ignore
    parent: fromRecord('parent', networkRecord),
  };
  const owner = kind === 'domain' ? '' : fromRecord('owner', main) || first('owner');
  const countryValue = main ? fromRecord('country', main) : first('country', (e) => !/^(?:registrant|admin|tech|billing)/.test(norm(e.key))); // prettier-ignore

  const notFound = !entries.some((e) => e.value && !['domain', 'domainname', 'status', ...KEYS.dbUpdated].includes(norm(e.key))) && [...read.notices.map((n) => n.text), ...entries.map((e) => `${e.key}: ${e.value}`)].some((t) => NOT_FOUND.test(t.trim())); // prettier-ignore

  return {
    kind,
    ...read,
    object,
    handle: first('handle'),
    registrar: registrar || owner,
    registrarId: first('registrarId'),
    registrarUrl: first('registrarUrl'),
    whoisServer: first('whoisServer'),
    registry: first('registry'),
    created: date('created'),
    updated: date('updated'),
    expires: date('expires'),
    dbUpdated: date('dbUpdated'),
    statuses,
    nameServers,
    dnssec,
    signed,
    country: countryValue,
    abuse,
    contacts: contacts.list,
    network,
    used,
    notFound,
  };
}

// ---------------------------------------------------------------- countries and checks

/**
 * The ISO 3166-1 alpha-2 code of a country written as a code (`fr`, `FR`), else ''.
 *
 * @param {string} value
 */
export function countryCode(value) {
  const v = value.trim().toUpperCase();
  if (/^[A-Z]{2}$/.test(v)) return v;
  return '';
}

/**
 * The emoji flag of an alpha-2 code.
 *
 * @param {string} a2
 */
export function flag(a2) {
  if (!/^[A-Z]{2}$/.test(a2) || a2 === 'ZZ' || a2 === 'XX') return '';
  return String.fromCodePoint(...[...a2].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

const DAY = 86400000;

/**
 * What a reader should notice: an expired name or one that expires soon, a very young one
 * (a sign of phishing), a hold or a pending deletion, no DNSSEC, contacts hidden.
 *
 * @param {Whois} whois
 * @param {number} [now]
 * @returns {Finding[]}
 */
export function check(whois, now = Date.now()) {
  /** @type {Finding[]} */
  const findings = [];
  if (whois.notFound) findings.push({ id: 'notFound', level: 'info' });
  const expires = whois.expires?.time;
  if (expires != null) {
    const days = Math.floor((expires - now) / DAY);
    if (days < 0) findings.push({ id: 'expired', level: 'bad', params: { days: -days } });
    else if (days <= 30) findings.push({ id: 'expiresSoon', level: 'warn', params: { days } });
  }
  const created = whois.created?.time;
  if (created != null && whois.kind === 'domain') {
    const days = Math.floor((now - created) / DAY);
    if (days >= 0 && days < 30) findings.push({ id: 'young', level: 'bad', params: { days } });
    else if (days >= 30 && days < 180) findings.push({ id: 'recent', level: 'warn', params: { days } }); // prettier-ignore
  }
  const codes = new Set(whois.statuses.map((s) => norm(s.code)));
  if (codes.has('clienthold') || codes.has('serverhold')) findings.push({ id: 'hold', level: 'bad' }); // prettier-ignore
  if (codes.has('pendingdelete') || codes.has('redemptionperiod')) findings.push({ id: 'deleting', level: 'bad' }); // prettier-ignore
  if (whois.kind === 'domain' && whois.statuses.length && !codes.has('clienttransferprohibited') && !codes.has('servertransferprohibited') && !codes.has('transferprohibited') && !codes.has('locked')) findings.push({ id: 'unlocked', level: 'info' }); // prettier-ignore
  if (whois.kind === 'domain' && whois.signed === false) findings.push({ id: 'unsigned', level: 'info' }); // prettier-ignore
  if (whois.contacts.some(({ contact }) => contact.redacted)) findings.push({ id: 'redacted', level: 'info' }); // prettier-ignore
  const order = { bad: 0, warn: 1, info: 2 };
  return findings.sort((a, b) => order[a.level] - order[b.level]);
}
