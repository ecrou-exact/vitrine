// @ts-check
/**
 * How each element whose content is not JSON reads a JSON value: the text it is turned into,
 * and the attributes the value may set. Serializers write valid text of each format, escaping
 * what has to be.
 *
 * @module core/data-formats
 */
import { isObject } from './data.js';
import { jsonText, listIn, wrapped } from './data-input.js';

/** @typedef {import('./data-input.js').DataResult} DataResult */

/**
 * @param {unknown} value
 * @returns {string} A cell, a variable or a field as text.
 */
function plain(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return JSON.stringify(value) ?? '';
}

// ---------------------------------------------------------------- code and Markdown

/** @param {unknown} value @returns {DataResult} */
export function codeFromData(value) {
  return wrapped(value, {
    keys: ['code', 'content', 'source', 'text'],
    attributes: {
      language: 'language', lang: 'language', label: 'label', filename: 'label', file: 'label',
      title: 'label', highlightLines: 'highlight-lines', highlight: 'highlight-lines',
      startLine: 'start-line', lineNumbers: 'line-numbers', wrap: 'wrap', tabSize: 'tab-size',
    }, // prettier-ignore
    // Any other value is shown as JSON.
    otherwise: (v) => ({ content: jsonText(v), attributes: { language: 'json' } }),
  });
}

/** @param {unknown} value @returns {DataResult} */
export function markdownFromData(value) {
  return wrapped(value, {
    keys: ['markdown', 'md', 'content', 'text', 'body'],
    attributes: { label: 'label', title: 'label', toc: 'toc', anchors: 'anchors' },
  });
}

// ---------------------------------------------------------------- tables

/**
 * @param {string} cell
 * @returns {string}
 */
function csvCell(cell) {
  return /[",\r\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell;
}

/**
 * Rows as objects (columns from their keys, in order of appearance), rows as arrays, or
 * `{ columns, rows }`.
 *
 * @param {unknown} value
 * @returns {DataResult}
 */
export function csvFromData(value) {
  if (typeof value === 'string') return { content: value };
  const rows = listIn(value, ['rows', 'data', 'items', 'records']) ?? [];
  const declared = isObject(value) ? listIn(value.columns, []) : null;
  /** @type {string[]} */
  let header = (declared ?? []).map((column) => plain(isObject(column) ? (column.key ?? column.name) : column)); // prettier-ignore
  /** @type {string[][]} */
  let body;
  if (rows.every(Array.isArray)) {
    body = rows.map((row) => /** @type {unknown[]} */ (row).map(plain));
  } else {
    if (!header.length) {
      /** @type {Set<string>} */
      const keys = new Set();
      for (const row of rows) if (isObject(row)) for (const key of Object.keys(row)) keys.add(key);
      header = [...keys];
    }
    body = rows.filter(isObject).map((row) => header.map((key) => (Object.hasOwn(row, key) ? plain(row[key]) : ''))); // prettier-ignore
  }
  const lines = header.length ? [header, ...body] : body;
  return { content: lines.map((cells) => cells.map(csvCell).join(',')).join('\n') };
}

// ---------------------------------------------------------------- terminal and logs

/**
 * A session as text, or a list of `{ command, output, prompt }` (or plain lines).
 *
 * @param {unknown} value
 * @returns {DataResult}
 */
export function terminalFromData(value) {
  const list = listIn(value, ['commands', 'session', 'steps', 'lines']);
  if (!list) return wrapped(value, { keys: ['session', 'transcript', 'text', 'content'], attributes: { prompt: 'prompt', label: 'label' } }); // prettier-ignore
  /** @type {string[]} */
  const lines = [];
  for (const item of list) {
    if (!isObject(item)) {
      lines.push(plain(item));
      continue;
    }
    if (item.command !== undefined)
      lines.push(`${plain(item.prompt) || '$'} ${plain(item.command)}`);
    const output = Array.isArray(item.output)
      ? item.output.map(plain).join('\n')
      : plain(item.output);
    if (output) lines.push(output.replace(/\n$/, ''));
  }
  const prompt = isObject(value) ? value.prompt : undefined;
  return {
    content: lines.join('\n'),
    attributes: { prompt, label: isObject(value) ? value.label : undefined },
  };
}

/**
 * Entries as JSON lines: a list of objects or strings, or `{ entries }`.
 *
 * @param {unknown} value
 * @returns {DataResult}
 */
export function logFromData(value) {
  const list = listIn(value, ['entries', 'logs', 'lines', 'events', 'items']);
  if (!list) return wrapped(value, { keys: ['log', 'text', 'content'], attributes: { label: 'label' } }); // prettier-ignore
  return {
    content: list
      .map((item) => (typeof item === 'string' ? item : JSON.stringify(item)))
      .join('\n'),
  };
}

// ---------------------------------------------------------------- configuration

/**
 * An object of variables (`{ PORT: 8080 }`), or a list of `{ key, value, comment }`.
 * Values that need it are quoted, and keys a dotenv file cannot hold are left out.
 *
 * @param {unknown} value
 * @returns {DataResult}
 */
export function envFromData(value) {
  if (typeof value === 'string') return { content: value };
  /** @type {[string, unknown, string][]} */
  let entries = [];
  const list = listIn(value, ['variables', 'entries', 'items']);
  if (list) {
    entries = list.filter(isObject).map((item) => [plain(item.key ?? item.name), item.value, plain(item.comment)]); // prettier-ignore
  } else if (isObject(value)) {
    const source = isObject(value.variables) ? value.variables : value;
    entries = Object.entries(source).map(([key, v]) => [key, v, '']);
  }
  const lines = [];
  for (const [key, raw, comment] of entries) {
    if (!/^[A-Za-z_][\w.-]*$/.test(key)) continue;
    if (comment) lines.push(...comment.split('\n').map((line) => `# ${line}`));
    const text = plain(raw);
    lines.push(`${key}=${/^[\w@%+=:,./-]*$/.test(text) ? text : JSON.stringify(text)}`);
  }
  return { content: lines.join('\n') };
}

/**
 * @param {string} key
 * @returns {string} A TOML key, quoted when it is not bare.
 */
function tomlKey(key) {
  return /^[A-Za-z0-9_-]+$/.test(key) ? key : JSON.stringify(key);
}

/**
 * @param {unknown} value
 * @returns {string} An inline TOML value.
 */
function tomlValue(value) {
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number') {
    if (Number.isNaN(value)) return 'nan';
    if (!Number.isFinite(value)) return value > 0 ? 'inf' : '-inf';
    return String(value);
  }
  if (typeof value === 'boolean') return String(value);
  if (Array.isArray(value))
    return `[${value
      .filter((v) => v !== null)
      .map(tomlValue)
      .join(', ')}]`;
  if (isObject(value))
    return `{ ${Object.entries(value).filter(([, v]) => v !== null).map(([k, v]) => `${tomlKey(k)} = ${tomlValue(v)}`).join(', ')} }`; // prettier-ignore
  return '""';
}

/**
 * @param {Record<string, any>} table
 * @param {string[]} path
 * @param {string[]} out
 * @param {number} depth
 */
function writeTable(table, path, out, depth) {
  const entries = Object.entries(table).filter(([, v]) => v !== null && v !== undefined);
  const isTableArray = (/** @type {unknown} */ v) =>
    Array.isArray(v) && v.length > 0 && v.every(isObject);
  const nested = (/** @type {unknown} */ v) => depth < 32 && (isObject(v) || isTableArray(v));
  for (const [key, v] of entries) if (!nested(v)) out.push(`${tomlKey(key)} = ${tomlValue(v)}`);
  for (const [key, v] of entries) {
    if (!nested(v)) continue;
    const name = [...path, tomlKey(key)];
    if (Array.isArray(v)) {
      for (const item of v) {
        out.push('', `[[${name.join('.')}]]`);
        writeTable(item, name, out, depth + 1);
      }
    } else {
      out.push('', `[${name.join('.')}]`);
      writeTable(v, name, out, depth + 1);
    }
  }
}

/**
 * An object as a TOML document. TOML has no null: such values are left out.
 *
 * @param {unknown} value
 * @returns {DataResult}
 */
export function tomlFromData(value) {
  if (typeof value === 'string') return { content: value };
  if (!isObject(value)) return { content: '' };
  /** @type {string[]} */
  const out = [];
  writeTable(value, [], out, 0);
  return { content: out.join('\n').replace(/^\n+/, '') };
}

// ---------------------------------------------------------------- XML

/**
 * @param {string} text
 * @param {boolean} [attribute]
 * @returns {string}
 */
function escapeXml(text, attribute = false) {
  const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // eslint-disable-next-line no-control-regex
  const clean = escaped.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
  return attribute ? clean.replace(/"/g, '&quot;') : clean;
}

/**
 * @param {string} name
 * @returns {string | null} The name when XML allows it.
 */
function xmlName(name) {
  return /^[A-Za-z_][\w.-]*(?::[A-Za-z_][\w.-]*)?$/.test(name) && !/^xml/i.test(name) ? name : null;
}

/**
 * @param {string} name
 * @param {unknown} value
 * @param {string} indent
 * @param {number} depth
 * @returns {string[]}
 */
function writeXml(name, value, indent, depth) {
  // A key XML does not allow as a name is kept as an attribute of an <item>.
  const tag = xmlName(name) ?? 'item';
  const attribute = tag === name ? '' : ` name="${escapeXml(name, true)}"`;
  if (Array.isArray(value)) return value.flatMap((item) => writeXml(name, item, indent, depth));
  if (!isObject(value) || depth > 64) {
    const text = value === null || value === undefined ? '' : escapeXml(plain(value));
    return [
      text ? `${indent}<${tag}${attribute}>${text}</${tag}>` : `${indent}<${tag}${attribute}/>`,
    ];
  }
  const attributes = isObject(value['@']) ? value['@'] : {};
  const own = Object.entries(attributes)
    .filter(([key]) => xmlName(key))
    .map(([key, v]) => ` ${key}="${escapeXml(plain(v), true)}"`)
    .join('');
  const children = Object.entries(value).filter(([key]) => key !== '@' && key !== '#text');
  const text = value['#text'] === undefined ? '' : escapeXml(plain(value['#text']));
  if (!children.length) return [`${indent}<${tag}${attribute}${own}>${text}</${tag}>`];
  return [
    `${indent}<${tag}${attribute}${own}>${text}`,
    ...children.flatMap(([key, v]) => writeXml(key, v, `${indent}  `, depth + 1)),
    `${indent}</${tag}>`,
  ];
}

/**
 * XML text, or a value written as XML: keys are elements, `@` holds attributes and `#text`
 * text, lists repeat their element. A value with several keys gets a `<root>` element.
 *
 * @param {unknown} value
 * @returns {DataResult}
 */
export function xmlFromData(value) {
  if (typeof value === 'string') return { content: value };
  if (isObject(value) && typeof value.xml === 'string') return { content: value.xml };
  const keys = isObject(value) ? Object.keys(value) : [];
  const lines =
    isObject(value) && keys.length === 1 && !Array.isArray(value[keys[0]])
      ? writeXml(keys[0], value[keys[0]], '', 0)
      : writeXml('root', value, '', 0);
  return { content: `<?xml version="1.0" encoding="UTF-8"?>\n${lines.join('\n')}` };
}

// ---------------------------------------------------------------- binary, patterns, schedules

/**
 * Bytes as `hex`, `base64`, a list of numbers, or `{ bytes }`.
 *
 * @param {unknown} value
 * @returns {DataResult}
 */
export function hexFromData(value) {
  const bytes = listIn(value, ['bytes', 'data']);
  if (bytes && bytes.every((b) => Number.isInteger(b) && Number(b) >= 0 && Number(b) <= 255))
    return {
      content: bytes.map((b) => Number(b).toString(16).padStart(2, '0')).join(' '),
      attributes: { format: 'hex' },
    };
  if (isObject(value)) {
    if (typeof value.base64 === 'string') return { content: value.base64, attributes: { format: 'base64', label: value.label } }; // prettier-ignore
    if (typeof value.hex === 'string') return { content: value.hex, attributes: { format: 'hex', label: value.label } }; // prettier-ignore
  }
  return { content: typeof value === 'string' ? value : '' };
}

/**
 * `{ pattern, flags, replace, text }`; a string is the text to test.
 *
 * @param {unknown} value
 * @returns {DataResult}
 */
export function regexFromData(value) {
  if (!isObject(value)) return { content: plain(value) };
  return {
    content: plain(value.text ?? value.test ?? value.input ?? value.subject),
    attributes: {
      pattern: value.pattern ?? value.regex ?? value.source,
      flags: value.flags,
      replace: value.replace ?? value.replacement,
    },
  };
}

/** @param {unknown} value @returns {DataResult} */
export function jwtFromData(value) {
  return wrapped(value, {
    keys: ['token', 'jwt', 'access_token', 'id_token', 'accessToken', 'idToken'],
    attributes: { now: 'now' },
    otherwise: () => ({ content: '' }),
  });
}

/**
 * An expression, `{ expression, timezone }`, or jobs `[{ schedule, command, comment }]`.
 *
 * @param {unknown} value
 * @returns {DataResult}
 */
export function cronFromData(value) {
  const list = listIn(value, ['jobs', 'entries', 'crontab', 'schedules']);
  if (list) {
    const lines = [];
    for (const item of list) {
      if (!isObject(item)) {
        lines.push(plain(item));
        continue;
      }
      if (item.comment)
        lines.push(
          ...plain(item.comment)
            .split('\n')
            .map((line) => `# ${line}`),
        );
      lines.push([plain(item.schedule ?? item.expression ?? item.cron), plain(item.user), plain(item.command)].filter(Boolean).join(' ')); // prettier-ignore
    }
    return {
      content: lines.join('\n'),
      attributes: isObject(value) ? { timezone: value.timezone ?? value.timeZone } : {},
    };
  }
  return wrapped(value, {
    keys: ['expression', 'schedule', 'cron', 'crontab'],
    attributes: { timezone: 'timezone', timeZone: 'timezone', count: 'count', label: 'label' },
    otherwise: () => ({ content: '' }),
  });
}

/**
 * PEM text, `{ pem }`, or a list of certificates (a chain).
 *
 * @param {unknown} value
 * @returns {DataResult}
 */
export function certFromData(value) {
  const list = listIn(value, ['certificates', 'chain', 'certs']);
  if (list)
    return {
      content: list
        .map((item) =>
          isObject(item) ? plain(item.pem ?? item.certificate ?? item.cert) : plain(item),
        )
        .filter(Boolean)
        .join('\n'),
    };
  return wrapped(value, {
    keys: ['pem', 'certificate', 'cert', 'csr'],
    attributes: { label: 'label', now: 'now' },
    otherwise: () => ({ content: '' }),
  });
}

// ---------------------------------------------------------------- security

/**
 * A text, `{ text }`, or a list of indicators (strings, or `{ value }` / `{ indicator }`
 * objects such as MISP attributes), one per line.
 *
 * @param {unknown} value
 * @returns {DataResult}
 */
export function iocFromData(value) {
  const list = listIn(value, ['indicators', 'iocs', 'Attribute', 'attributes', 'objects']);
  if (list)
    return {
      content: list
        .map((item) =>
          isObject(item) ? plain(item.value ?? item.indicator ?? item.name ?? '') : plain(item),
        ) // prettier-ignore
        .filter(Boolean)
        .join('\n'),
    };
  return wrapped(value, { keys: ['text', 'content', 'report', 'body'] });
}

/**
 * `"CVSS:…"`, `{ vector, score }`, or NVD and OSV objects (`vectorString`, `cvssData`,
 * `baseScore`).
 *
 * @param {unknown} value
 * @returns {DataResult}
 */
export function cvssFromData(value) {
  const inner = isObject(value) && isObject(value.cvssData) ? value.cvssData : value;
  return wrapped(inner, {
    keys: ['vector', 'vectorString', 'cvss', 'score_vector'],
    attributes: { baseScore: 'score', score: 'score' },
    otherwise: () => ({ content: '' }),
  });
}

/**
 * Raw headers as a string; an object of headers (`{ name: value }`, a list value for a
 * repeated header); a list of `{ name, value }` or `[name, value]`; or a HAR entry or
 * response (`{ response: { status, httpVersion, headers } }`).
 *
 * @param {unknown} value
 * @returns {DataResult}
 */
export function headersFromData(value) {
  if (typeof value === 'string') return { content: value };
  const response = isObject(value) && isObject(value.response) ? value.response : value;
  /** @type {string[]} */
  const lines = [];
  if (isObject(response) && typeof response.status === 'number')
    lines.push(`${plain(response.httpVersion) || 'HTTP/1.1'} ${response.status} ${plain(response.statusText)}`.trim()); // prettier-ignore
  const headers = isObject(response) && 'headers' in response ? response.headers : response;
  /**
   * @param {unknown} name
   * @param {unknown} item
   */
  const add = (name, item) => {
    const key = plain(name).replace(/[\r\n:]/g, '');
    if (!key) return;
    for (const v of Array.isArray(item) ? item : [item])
      lines.push(`${key}: ${plain(v).replace(/[\r\n]+/g, ' ')}`);
  };
  if (Array.isArray(headers)) {
    for (const item of headers)
      if (Array.isArray(item)) add(item[0], item[1]);
      else if (isObject(item)) add(item.name, item.value);
  } else if (isObject(headers)) for (const [name, item] of Object.entries(headers)) add(name, item);
  return { content: lines.join('\n') };
}

/** Numeric record types of DNS-over-HTTPS JSON answers. */
const DNS_TYPES = /** @type {Record<number, string>} */ ({
  1: 'A', 2: 'NS', 5: 'CNAME', 6: 'SOA', 12: 'PTR', 13: 'HINFO', 15: 'MX', 16: 'TXT', 17: 'RP',
  28: 'AAAA', 29: 'LOC', 33: 'SRV', 35: 'NAPTR', 39: 'DNAME', 43: 'DS', 44: 'SSHFP', 46: 'RRSIG',
  47: 'NSEC', 48: 'DNSKEY', 50: 'NSEC3', 51: 'NSEC3PARAM', 52: 'TLSA', 53: 'SMIMEA', 59: 'CDS',
  60: 'CDNSKEY', 64: 'SVCB', 65: 'HTTPS', 99: 'SPF', 256: 'URI', 257: 'CAA',
}); // prettier-ignore

/**
 * DNS-over-HTTPS JSON (`{ Answer, Authority, Additional }` as Google and Cloudflare return it),
 * or a list of `{ name, type, ttl, data }` records, as zone lines.
 *
 * @param {unknown} value
 * @returns {DataResult}
 */
export function dnsFromData(value) {
  if (typeof value === 'string') return { content: value };
  /** @type {[string, unknown[] | null][]} */
  const sections = isObject(value)
    ? [['', listIn(value, ['Answer', 'answer', 'records'])], ['AUTHORITY', listIn(value.Authority, [])], ['ADDITIONAL', listIn(value.Additional, [])]] // prettier-ignore
    : [['', Array.isArray(value) ? value : null]];
  /** @type {string[]} */
  const lines = [];
  for (const [section, list] of sections) {
    if (!list?.length) continue;
    if (section) lines.push('', `;; ${section} SECTION:`);
    for (const item of list) {
      if (!isObject(item)) continue;
      const type = typeof item.type === 'number' ? (DNS_TYPES[item.type] ?? `TYPE${item.type}`) : plain(item.type).toUpperCase(); // prettier-ignore
      let data = plain(item.data ?? item.value ?? '').replace(/[\r\n]+/g, ' ');
      if ((type === 'TXT' || type === 'SPF') && !data.startsWith('"')) data = `"${data.replace(/(["\\])/g, '\\$1')}"`; // prettier-ignore
      const ttl = item.TTL ?? item.ttl;
      lines.push([plain(item.name).replace(/\s/g, '') || '@', typeof ttl === 'number' ? String(ttl) : '', 'IN', type, data].filter(Boolean).join('\t')); // prettier-ignore
    }
  }
  return { content: lines.join('\n').trim() };
}

/**
 * A URL; a list of URLs (strings, or objects with `url`, `href`, `uri` or `value`); `{ url }`;
 * `{ urls }`; or a redirect list, such as Lookyloo's `{ response: { redirects } }`.
 *
 * @param {unknown} value
 * @returns {DataResult}
 */
export function urlFromData(value) {
  /** @param {unknown} item @returns {string} */
  const one = (item) => (isObject(item) ? plain(item.url ?? item.href ?? item.uri ?? item.value ?? '') : plain(item)); // prettier-ignore
  const inner = isObject(value) && isObject(value.response) ? value.response : value;
  const list = listIn(inner, ['urls', 'redirects', 'chain', 'links']);
  if (list) return { content: list.map(one).filter(Boolean).join('\n') };
  return { content: one(inner) };
}

/**
 * A text to hash, or `{ text, expected }` (`expected`, `hash`, `sha256`… set `expected`).
 *
 * @param {unknown} value
 * @returns {DataResult}
 */
export function hashFromData(value) {
  return wrapped(value, {
    keys: ['text', 'content', 'value'],
    attributes: { expected: 'expected', hash: 'expected', sha256: 'expected', sha512: 'expected', algorithms: 'algorithms' }, // prettier-ignore
  });
}

// ---------------------------------------------------------------- WHOIS and RDAP

/** RDAP event actions as WHOIS keys. */
const RDAP_EVENTS = /** @type {Record<string, string>} */ ({
  registration: 'Creation Date',
  expiration: 'Registry Expiry Date',
  'last changed': 'Updated Date',
  'last update of rdap database': 'Last update of RDAP database',
  transfer: 'Transfer Date',
  reregistration: 'Re-registration Date',
  reinstantiation: 'Reinstantiation Date',
  deletion: 'Deletion Date',
});

/** vCard properties (RFC 7095) as the end of WHOIS contact keys. */
const VCARD = /** @type {Record<string, string>} */ ({
  fn: 'Name', org: 'Organization', email: 'Email', tel: 'Phone', kind: 'Kind', title: 'Title',
  role: 'Role', url: 'URL', lang: 'Language', note: 'Note', version: '',
}); // prettier-ignore

/**
 * RDAP JSON (RFC 9083: a domain, an IP network, an autonomous system or an entity) as WHOIS
 * lines, so both views of `<vt-whois>` read it; or a WHOIS answer given as a string or as
 * `{ whois }`, `{ raw }`, `{ text }`. Every RDAP member is written out: the ones without a
 * WHOIS key keep their JSON name.
 *
 * @param {unknown} value
 * @returns {DataResult}
 */
export function whoisFromData(value) {
  if (typeof value === 'string') return { content: value };
  if (!isObject(value)) return { content: '' };
  for (const key of ['whois', 'raw', 'text', 'content']) if (typeof value[key] === 'string') return { content: /** @type {string} */ (value[key]) }; // prettier-ignore
  /** @type {string[]} */
  const lines = [];
  /** @type {string[]} */
  const notices = [];
  /** @param {string} key @param {unknown} v */
  const put = (key, v) => {
    const text = plain(v)
      .replace(/[\r\n]+/g, ' ')
      .trim();
    if (text) lines.push(`${key}: ${text}`);
  };
  /** @param {unknown} list @param {string} prefix */
  const remarks = (list, prefix) => {
    for (const item of listIn(list, []) ?? []) {
      if (!isObject(item)) continue;
      const title = plain(item.title);
      const description = listIn(item.description, []) ?? [];
      notices.push(`% ${prefix}${title ? `${title}: ` : ''}${description.map(plain).join(' ')}`.trim()); // prettier-ignore
      for (const link of listIn(item.links, []) ?? []) if (isObject(link) && link.href) notices.push(`% ${plain(link.href)}`); // prettier-ignore
    }
  };
  /**
   * @param {Record<string, unknown>} entity
   * @param {string} [role]
   */
  const writeEntity = (entity, role) => {
    const roles = (listIn(entity.roles, []) ?? []).map(plain);
    const names = role ? [role] : roles.length ? roles : ['entity'];
    for (const r of names) {
      const prefix = r === 'registrar' ? 'Registrar' : r === 'abuse' ? 'Abuse' : r === 'administrative' ? 'Admin' : r === 'technical' ? 'Tech' : r[0].toUpperCase() + r.slice(1); // prettier-ignore
      if (r === 'registrar') {
        const vcard = isObject(entity) && Array.isArray(entity.vcardArray) ? entity.vcardArray[1] : null; // prettier-ignore
        const fn = Array.isArray(vcard) ? vcard.find((p) => Array.isArray(p) && p[0] === 'fn')?.[3] : ''; // prettier-ignore
        put('Registrar', fn || entity.handle);
        for (const id of listIn(entity.publicIds, []) ?? []) if (isObject(id)) put(`Registrar ${plain(id.type)}`.replace(/IANA Registrar ID$/i, 'IANA ID'), id.identifier); // prettier-ignore
      } else put(`${prefix} Handle`, entity.handle);
      const vcard = Array.isArray(entity.vcardArray) ? entity.vcardArray[1] : null;
      if (Array.isArray(vcard)) {
        for (const prop of vcard) {
          if (!Array.isArray(prop)) continue;
          const [name, params, , ...values] = prop;
          if (r === 'registrar' && name === 'fn') continue;
          if (name === 'adr') {
            const adr = Array.isArray(values[0]) ? values[0] : values;
            const label = isObject(params) && params.label ? plain(params.label) : '';
            if (label) for (const l of label.split(/\n/)) put(`${prefix} Street`, l);
            else {
              const [pobox, ext, street, city, region, postal, country] = adr;
              for (const s of [pobox, ext, ...(Array.isArray(street) ? street : [street])]) put(`${prefix} Street`, s); // prettier-ignore
              put(`${prefix} City`, city);
              put(`${prefix} State/Province`, region);
              put(`${prefix} Postal Code`, postal);
              put(`${prefix} Country`, (isObject(params) && params.cc) || country);
            }
            continue;
          }
          const key = name in VCARD ? VCARD[name] : name;
          if (!key) continue;
          const type = isObject(params) && params.type ? plain(params.type) : '';
          put(`${prefix} ${key === 'Phone' && /fax/.test(type) ? 'Fax' : key}`, values.map((v) => plain(v).replace(/^tel:/, '')).join(' ')); // prettier-ignore
        }
      }
      for (const e of listIn(entity.events, []) ?? []) if (isObject(e)) put(`${prefix} ${plain(e.eventAction)}`, e.eventDate); // prettier-ignore
      remarks(entity.remarks, `${prefix}: `);
    }
    for (const inner of listIn(entity.entities, []) ?? []) if (isObject(inner)) writeEntity(inner); // prettier-ignore
  };

  const cls = plain(value.objectClassName);
  if (cls === 'domain' || value.ldhName) {
    put('Domain Name', value.ldhName ?? value.unicodeName);
    if (value.unicodeName && value.unicodeName !== value.ldhName) put('Domain Name (Unicode)', value.unicodeName); // prettier-ignore
  } else if (cls === 'ip network' || value.startAddress) {
    put('inetnum', value.startAddress && value.endAddress ? `${plain(value.startAddress)} - ${plain(value.endAddress)}` : value.handle); // prettier-ignore
    put('netname', value.name);
    put('status', value.type);
    put('country', value.country);
    put('parent', value.parentHandle);
    for (const c of listIn(value.cidr0_cidrs, []) ?? []) if (isObject(c)) put('cidr', `${plain(c.v4prefix ?? c.v6prefix)}/${plain(c.length)}`); // prettier-ignore
  } else if (cls === 'autnum' || value.startAutnum) {
    put('aut-num', `AS${plain(value.startAutnum)}${value.endAutnum && value.endAutnum !== value.startAutnum ? ` - AS${plain(value.endAutnum)}` : ''}`); // prettier-ignore
    put('as-name', value.name);
    put('country', value.country);
  } else if (cls === 'entity') {
    writeEntity(value);
  }
  if (cls !== 'entity')
    put(cls === 'domain' || value.ldhName ? 'Registry Domain ID' : 'handle', value.handle);
  for (const s of listIn(value.status, []) ?? []) put(cls === 'domain' || value.ldhName ? 'Domain Status' : 'rdap-status', s); // prettier-ignore
  for (const e of listIn(value.events, []) ?? []) {
    if (!isObject(e)) continue;
    const action = plain(e.eventAction).toLowerCase();
    put(RDAP_EVENTS[action] ?? `Event ${action}`, e.eventDate);
  }
  for (const ns of listIn(value.nameservers, []) ?? []) {
    if (!isObject(ns)) continue;
    const ips = isObject(ns.ipAddresses) ? [...(listIn(ns.ipAddresses.v4, []) ?? []), ...(listIn(ns.ipAddresses.v6, []) ?? [])].map(plain) : []; // prettier-ignore
    put('Name Server', [plain(ns.ldhName), ...ips].join(' '));
  }
  if (isObject(value.secureDNS)) {
    const sd = value.secureDNS;
    put(
      'DNSSEC',
      sd.delegationSigned === true
        ? 'signedDelegation'
        : sd.delegationSigned === false
          ? 'unsigned'
          : '',
    );
    for (const ds of listIn(sd.dsData, []) ?? []) if (isObject(ds)) put('DS Record', [ds.keyTag, ds.algorithm, ds.digestType, ds.digest].map(plain).join(' ')); // prettier-ignore
  }
  put('Port 43 WHOIS Server', value.port43);
  for (const link of listIn(value.links, []) ?? []) if (isObject(link) && link.rel === 'self') put('RDAP URL', link.href); // prettier-ignore
  // Contacts after a blank line: an RPSL object (`inetnum`, `aut-num`) ends there, so they
  // are read as contacts, not as fields of the object.
  const entities = cls === 'entity' ? [] : (listIn(value.entities, []) ?? []).filter(isObject);
  if (entities.length) lines.push('');
  for (const entity of entities) writeEntity(/** @type {Record<string, unknown>} */ (entity));
  remarks(value.remarks, '');
  remarks(value.notices, '');
  return { content: [...lines, ...(notices.length ? ['', ...notices] : [])].join('\n') };
}
