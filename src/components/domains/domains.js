// @ts-check
/**
 * Reads what `<vt-domains>` shows: the hosts a page contacted, from a HAR file, a list of
 * URLs (with an optional IP after each), or JSON, grouped by registered domain and split
 * into first party (the site's own domain) and third parties.
 *
 * @module components/domains/domains
 */
import { baseDomain } from '../../core/urls.js';
import { TYPES, parseHar, typeOf } from '../waterfall/waterfall.js';

/** @typedef {import('../waterfall/waterfall.js').ResourceType} ResourceType */

/**
 * @typedef {object} Host
 * @property {string} host
 * @property {string[]} ips
 * @property {number} requests
 * @property {number} transfer - Bytes, 0 when unknown.
 * @property {ResourceType[]} types
 * @property {boolean} insecure - Some requests used http: or ws:.
 * @typedef {object} DomainGroup
 * @property {string} domain - Registered domain (or the IP address).
 * @property {boolean} thirdParty
 * @property {Host[]} hosts - Most requests first.
 * @property {number} requests
 * @property {number} transfer
 * @property {string[]} ips
 * @typedef {object} Domains
 * @property {string} site - The first-party domain.
 * @property {DomainGroup[]} groups - First party first, then most requests.
 * @property {{ domains: number, hosts: number, ips: number, requests: number, thirdParty: number }} totals
 * @typedef {{ url: string, ip: string, type: ResourceType, transfer: number }} Request
 */

export const MAX_REQUESTS = 20000;

const IP = /^(?:\d{1,3}(?:\.\d{1,3}){3}|\[?[0-9a-f:]*:[0-9a-f:.]*\]?)$/i;

/**
 * @param {string} url
 * @returns {{ host: string, scheme: string } | null}
 */
function hostOf(url) {
  try {
    const parsed = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(url) ? url : `https://${url}`);
    if (!parsed.hostname) return null;
    return { host: parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase(), scheme: parsed.protocol.slice(0, -1) }; // prettier-ignore
  } catch {
    return null;
  }
}

/**
 * Requests from the text: a HAR file, JSON (a list of URLs or of `{ url, ip, type, size }`,
 * or `{ site, requests }`), or lines with a URL and an optional IP address.
 *
 * @param {string} text
 * @returns {{ ok: true, requests: Request[], site: string } | { ok: false, error: 'json' | 'shape', message: string }}
 */
export function readRequests(text) {
  const source = text.trim();
  if (!source) return { ok: true, requests: [], site: '' };
  if (/^[[{]/.test(source)) {
    /** @type {any} */
    let value;
    try {
      value = JSON.parse(source);
    } catch (error) {
      return { ok: false, error: 'json', message: /** @type {Error} */ (error).message };
    }
    if (
      value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      (value.log || value.entries)
    ) {
      const har = parseHar(source);
      if (!har.ok) return { ok: false, error: 'shape', message: har.error };
      const page = har.har.pages[0];
      const requests = har.har.pages.flatMap((p) => p.entries).map((e) => ({ url: e.url, ip: e.ip, type: e.type, transfer: Math.max(0, e.transfer) })); // prettier-ignore
      return { ok: true, requests, site: page?.domain ?? '' };
    }
    const list = Array.isArray(value) ? value : Array.isArray(value?.requests) ? value.requests : Array.isArray(value?.urls) ? value.urls : null; // prettier-ignore
    if (!list) return { ok: false, error: 'shape', message: 'Expected a HAR file or a list of requests.' }; // prettier-ignore
    const site = typeof value?.site === 'string' ? value.site : '';
    /** @type {Request[]} */
    const requests = [];
    for (const item of list.slice(0, MAX_REQUESTS)) {
      const url = typeof item === 'string' ? item : String(item?.url ?? item?.host ?? item?.domain ?? ''); // prettier-ignore
      if (!url) continue;
      const ip = typeof item === 'object' && item ? String(item.ip ?? item.address ?? '') : '';
      const declared = typeof item === 'object' && item ? String(item.type ?? '') : '';
      const type = /** @type {ResourceType} */ (TYPES.includes(/** @type {any} */ (declared)) ? declared : typeOf(declared, '', url)); // prettier-ignore
      const size = Number(typeof item === 'object' && item ? (item.size ?? item.transfer ?? 0) : 0); // prettier-ignore
      requests.push({ url: url.slice(0, 4000), ip: IP.test(ip) ? ip : '', type, transfer: Number.isFinite(size) && size > 0 ? size : 0 }); // prettier-ignore
    }
    return { ok: true, requests, site };
  }
  /** @type {Request[]} */
  const requests = [];
  for (const line of source.split(/\r?\n/).slice(0, MAX_REQUESTS)) {
    const [url = '', ip = ''] = line.trim().split(/\s+/);
    if (!url || url.startsWith('#')) continue;
    requests.push({ url: url.slice(0, 4000), ip: IP.test(ip) ? ip : '', type: typeOf('', '', url), transfer: 0 }); // prettier-ignore
  }
  return { ok: true, requests, site: '' };
}

/**
 * Groups requests by registered domain, then by host.
 *
 * @param {Request[]} requests
 * @param {string} [site] - The first-party domain; default: the first request's.
 * @returns {Domains}
 */
export function groupDomains(requests, site = '') {
  /** @type {Map<string, { host: string, ips: Set<string>, requests: number, transfer: number, types: Set<ResourceType>, insecure: boolean }>} */
  const hosts = new Map();
  let first = '';
  for (const r of requests) {
    const parsed = hostOf(r.url);
    if (!parsed) continue;
    if (!first) first = parsed.host;
    const item = hosts.get(parsed.host) ?? { host: parsed.host, ips: new Set(), requests: 0, transfer: 0, types: new Set(), insecure: false }; // prettier-ignore
    item.requests += 1;
    item.transfer += r.transfer;
    if (r.ip) item.ips.add(r.ip.replace(/^\[|\]$/g, ''));
    item.types.add(r.type);
    if (parsed.scheme === 'http' || parsed.scheme === 'ws') item.insecure = true;
    hosts.set(parsed.host, item);
  }
  const own = baseDomain((hostOf(site)?.host ?? site) || first);
  /** @type {Map<string, DomainGroup>} */
  const groups = new Map();
  for (const item of hosts.values()) {
    const domain = baseDomain(item.host);
    const group = groups.get(domain) ?? { domain, thirdParty: Boolean(own) && domain !== own, hosts: [], requests: 0, transfer: 0, ips: [] }; // prettier-ignore
    group.hosts.push({ host: item.host, ips: [...item.ips], requests: item.requests, transfer: item.transfer, types: TYPES.filter((t) => item.types.has(t)), insecure: item.insecure }); // prettier-ignore
    group.requests += item.requests;
    group.transfer += item.transfer;
    groups.set(domain, group);
  }
  const list = [...groups.values()];
  for (const g of list) {
    g.hosts.sort((a, b) => b.requests - a.requests || a.host.localeCompare(b.host));
    g.ips = [...new Set(g.hosts.flatMap((x) => x.ips))];
  }
  list.sort((a, b) => Number(a.thirdParty) - Number(b.thirdParty) || b.requests - a.requests || a.domain.localeCompare(b.domain)); // prettier-ignore
  return {
    site: own,
    groups: list,
    totals: {
      domains: list.length,
      hosts: hosts.size,
      ips: new Set(list.flatMap((g) => g.ips)).size,
      requests: list.reduce((s, g) => s + g.requests, 0),
      thirdParty: list.filter((g) => g.thirdParty).length,
    },
  };
}

/**
 * @param {string} cell
 * @returns {string} A CSV cell; cells a spreadsheet would run as a formula are prefixed.
 */
function csvCell(cell) {
  const safe = /^[=+\-@\t\r]/.test(cell) ? `'${cell}` : cell;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/**
 * @param {Domains} data
 * @returns {string}
 */
export function toCsv(data) {
  const rows = [['domain', 'host', 'party', 'requests', 'bytes', 'ips', 'types']];
  for (const g of data.groups)
    for (const x of g.hosts)
      rows.push([g.domain, x.host, g.thirdParty ? 'third' : 'first', String(x.requests), String(x.transfer), x.ips.join(' '), x.types.join(' ')]); // prettier-ignore
  return rows.map((r) => r.map(csvCell).join(',')).join('\n') + '\n';
}
