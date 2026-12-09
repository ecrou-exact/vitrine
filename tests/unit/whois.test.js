import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  check,
  flag,
  isRedacted,
  parseDate,
  parseStatus,
  parseWhois,
  readField,
} from '../../src/components/whois/whois.js';
import { whoisFromData } from '../../src/core/data-formats.js';

/** @param {string} name */
const fixture = (name) => readFileSync(join(import.meta.dirname, 'fixtures', 'security', name), 'utf8'); // prettier-ignore

/** @param {import('../../src/components/whois/whois.js').Whois} w */
const unused = (w) => w.entries.filter((e) => !w.used.has(e.id));

describe('readField', () => {
  it('reads the usual shapes of a field', () => {
    expect(readField('   Domain Name: EXAMPLE.COM')).toMatchObject({ key: 'Domain Name', value: 'EXAMPLE.COM' }); // prettier-ignore
    expect(readField('inetnum:        192.0.2.0 - 192.0.2.255')).toMatchObject({ key: 'inetnum' });
    expect(readField('Registrar......: Foo')).toMatchObject({ key: 'Registrar', value: 'Foo' });
    expect(readField('a. [Domain Name]   EXAMPLE.JP')).toMatchObject({ key: 'Domain Name', value: 'EXAMPLE.JP' }); // prettier-ignore
    expect(readField('>>> Last update of whois database: 2026-11-30T08:00:00Z <<<')).toMatchObject({ key: 'Last update of whois database' }); // prettier-ignore
  });

  it('leaves URLs and sentences alone', () => {
    expect(readField('https://www.icann.org/wicf/')).toBeNull();
    expect(readField('For more information on Whois status codes, please visit the site of ICANN: https://icann.org/epp')).toBeNull(); // prettier-ignore
  });
});

describe('parseDate', () => {
  it('reads the formats of WHOIS servers', () => {
    const day = Date.UTC(2026, 10, 30);
    expect(parseDate('2026-11-30T00:00:00Z')).toBe(day);
    expect(parseDate('2026-11-30')).toBe(day);
    expect(parseDate('2026.11.30')).toBe(day);
    expect(parseDate('2026/11/30')).toBe(day);
    expect(parseDate('30-Nov-2026')).toBe(day);
    expect(parseDate('30.11.2026')).toBe(day);
    expect(parseDate('20261130')).toBe(day);
    expect(parseDate('2026-11-30T02:00:00+02:00')).toBe(day);
    expect(parseDate('not a date')).toBeNull();
  });
});

describe('parseWhois', () => {
  it('reads a registry and a registrar answer', () => {
    const w = parseWhois(fixture('whois-domain.txt'));
    expect(w.kind).toBe('domain');
    expect(w.object).toBe('vitrine-demo.com');
    expect(w.registrar).toBe('Example Registrar, LLC');
    expect(w.registrarId).toBe('9999');
    expect(w.expires?.time).toBe(Date.UTC(2027, 5, 11, 16, 40, 5));
    expect(w.statuses.map((s) => s.code)).toEqual(['clientDeleteProhibited', 'clientTransferProhibited']); // prettier-ignore
    expect(w.nameServers.map((n) => n.name)).toEqual(['ns1.example-dns.net', 'ns2.example-dns.net']); // prettier-ignore
    expect(w.signed).toBe(true);
    expect(w.abuse.email).toBe('abuse@example-registrar.net');
    expect(w.sources.map((s) => s.server).filter(Boolean)).toEqual(['whois.verisign-grs.com', 'whois.example-registrar.net']); // prettier-ignore
    const registrant = w.contacts.find((c) => c.role === 'registrant')?.contact;
    expect(registrant).toMatchObject({ organization: 'Vitrine Demo SARL', city: 'Luxembourg', country: 'LU', redacted: true }); // prettier-ignore
    expect(w.contacts.find((c) => c.role === 'tech')?.contact.phone).toBe('+49.3012345678 ext. 42');
  });

  it('loses no line: unknown fields stay unused, sentences become notices', () => {
    const text = fixture('whois-domain.txt');
    const w = parseWhois(text);
    expect(unused(w).map((e) => e.key)).toEqual(['Custom Reseller']);
    expect(w.notices.some((n) => n.text.startsWith('NOTICE:'))).toBe(true);
    // Every non-blank line is a field, a comment, a server change or a notice.
    const accounted = new Set([...w.entries.map((e) => e.line), ...w.notices.map((n) => n.line), ...w.lines.filter((l) => l.kind === 'server').map((l) => l.n)]); // prettier-ignore
    const missing = text.split('\n').map((l, i) => [l, i + 1]).filter(([l, n]) => String(l).trim() && !accounted.has(n)); // prettier-ignore
    expect(missing).toEqual([]);
  });

  it('reads RIPE objects', () => {
    const w = parseWhois(fixture('whois-ripe.txt'));
    expect(w.kind).toBe('network');
    expect(w.network).toMatchObject({ range: '192.0.2.0 - 192.0.2.255', name: 'DEMO-HOSTING-NET', type: 'ASSIGNED PA', cidr: ['192.0.2.0/24'], origin: ['AS64500'] }); // prettier-ignore
    expect(w.country).toBe('NL');
    expect(w.abuse.email).toBe('abuse@demo-hosting.example');
    expect(w.records.map((r) => r.kind)).toEqual(['inetnum', 'role', 'route']);
  });

  it('reads indented sections and [Section] headers', () => {
    const w = parseWhois('Domain name:\n    example.co.uk\n\nRegistrar:\n    Demo Ltd [Tag = DEMO]\n    URL: https://demo.example\n\nRelevant dates:\n    Registered on: 01-Jan-2000\n    Expiry date:  01-Jan-2030\n\n[Tech-C]\nName: Ops\nEmail: ops@example.de'); // prettier-ignore
    expect(w.object).toBe('example.co.uk');
    expect(w.registrar).toBe('Demo Ltd [Tag = DEMO]');
    expect(w.created?.time).toBe(Date.UTC(2000, 0, 1));
    expect(w.expires?.time).toBe(Date.UTC(2030, 0, 1));
    expect(w.contacts.find((c) => c.role === 'tech')?.contact.email).toBe('ops@example.de');
  });

  it('notices a name that is not registered', () => {
    const w = parseWhois('No match for "FREE-NAME-DEMO.COM".\n>>> Last update of whois database: 2026-11-30T08:00:00Z <<<'); // prettier-ignore
    expect(w.notFound).toBe(true);
    expect(check(w).map((f) => f.id)).toContain('notFound');
  });

  it('cuts very long answers', () => {
    const w = parseWhois('Remark: x\n'.repeat(30000));
    expect(w.lines.length).toBe(20000);
  });
});

describe('statuses, redaction, flags', () => {
  it('splits EPP statuses from their URL', () => {
    expect(parseStatus('clientHold https://icann.org/epp#clientHold')).toEqual([{ code: 'clientHold', url: 'https://icann.org/epp#clientHold', raw: 'clientHold https://icann.org/epp#clientHold' }]); // prettier-ignore
    expect(parseStatus('ACTIVE, OK').map((s) => s.code)).toEqual(['ACTIVE', 'OK']);
  });

  it('marks hidden values', () => {
    expect(isRedacted('REDACTED FOR PRIVACY')).toBe(true);
    expect(isRedacted('Data Protected')).toBe(true);
    expect(isRedacted('Jane Example')).toBe(false);
  });

  it('draws flags only for country codes', () => {
    expect(flag('FR')).toBe('🇫🇷');
    expect(flag('France')).toBe('');
    expect(flag('ZZ')).toBe('');
  });
});

describe('check', () => {
  it('finds a young domain on hold and unsigned', () => {
    const now = Date.UTC(2026, 10, 30);
    const w = parseWhois('Domain Name: X.EXAMPLE\nCreation Date: 2026-11-25T00:00:00Z\nRegistry Expiry Date: 2026-12-10T00:00:00Z\nDomain Status: clientHold\nDNSSEC: unsigned'); // prettier-ignore
    expect(check(w, now).map((f) => f.id)).toEqual(['young', 'hold', 'expiresSoon', 'unlocked', 'unsigned']); // prettier-ignore
  });

  it('finds an expired domain', () => {
    const w = parseWhois('Domain Name: X.EXAMPLE\nRegistry Expiry Date: 2020-01-01');
    expect(check(w, Date.UTC(2026, 0, 1))[0]).toMatchObject({ id: 'expired', level: 'bad' });
  });
});

describe('whoisFromData', () => {
  it('writes RDAP out as WHOIS lines', () => {
    const { content } = whoisFromData({
      objectClassName: 'domain',
      ldhName: 'example.com',
      status: ['client transfer prohibited'],
      events: [{ eventAction: 'registration', eventDate: '1995-08-14T04:00:00Z' }, { eventAction: 'expiration', eventDate: '2027-08-13T04:00:00Z' }], // prettier-ignore
      nameservers: [{ ldhName: 'a.iana-servers.net', ipAddresses: { v4: ['199.43.135.53'] } }],
      secureDNS: { delegationSigned: true },
      entities: [
        { roles: ['registrar'], publicIds: [{ type: 'IANA Registrar ID', identifier: '376' }], vcardArray: ['vcard', [['fn', {}, 'text', 'RESERVED-Internet Assigned Numbers Authority']]] }, // prettier-ignore
        { roles: ['registrant'], vcardArray: ['vcard', [['org', {}, 'text', 'Demo Org'], ['adr', { cc: 'US' }, 'text', ['', '', '1 Main St', 'Springfield', 'IL', '62701', '']]]] }, // prettier-ignore
      ],
      notices: [{ title: 'Terms', description: ['Use responsibly.'] }],
    });
    const w = parseWhois(String(content));
    expect(w.object).toBe('example.com');
    expect(w.registrar).toBe('RESERVED-Internet Assigned Numbers Authority');
    expect(w.registrarId).toBe('376');
    expect(w.created?.time).toBe(Date.UTC(1995, 7, 14, 4));
    expect(w.nameServers).toEqual([{ name: 'a.iana-servers.net', addresses: ['199.43.135.53'] }]);
    expect(w.signed).toBe(true);
    expect(w.contacts.find((c) => c.role === 'registrant')?.contact).toMatchObject({ organization: 'Demo Org', city: 'Springfield', country: 'US' }); // prettier-ignore
    expect(w.notices.map((n) => n.text)).toContain('Terms: Use responsibly.');
  });

  it('keeps a raw answer given in JSON', () => {
    expect(whoisFromData({ whois: 'Domain Name: X' }).content).toBe('Domain Name: X');
  });
});
