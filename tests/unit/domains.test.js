import { afterEach, describe, expect, it } from 'vitest';
import { groupDomains, readRequests, toCsv } from '../../src/components/domains/domains.js';
import { VtDomains } from '../../src/components/domains/vt-domains.js';

if (!customElements.get('vt-domains')) customElements.define('vt-domains', VtDomains);

afterEach(() => {
  document.body.innerHTML = '';
});

const LIST = `https://shop.example/ 203.0.113.10
https://cdn.shop.example/app.js 203.0.113.20
http://img.shop.example/a.png
https://www.googletagmanager.com/gtm.js 142.250.0.1
# a comment
https://www.googletagmanager.com/ns.html not-an-ip`;

describe('readRequests and groupDomains', () => {
  it('groups a list of URLs by registered domain, first party first', () => {
    const read = readRequests(LIST);
    expect(read.ok && read.requests.length).toBe(5);
    const data = groupDomains(/** @type {any} */ (read).requests);
    expect(data.site).toBe('shop.example');
    expect(data.groups.map((g) => [g.domain, g.thirdParty, g.requests])).toEqual([
      ['shop.example', false, 3],
      ['googletagmanager.com', true, 2],
    ]);
    expect(data.groups[0].hosts.find((x) => x.host === 'img.shop.example')?.insecure).toBe(true);
    expect(data.groups[1].ips).toEqual(['142.250.0.1']);
    expect(data.totals).toEqual({ domains: 2, hosts: 4, ips: 3, requests: 5, thirdParty: 1 });
  });

  it('reads a HAR file and takes the site from its page', () => {
    const har = {
      log: {
        entries: [
          { request: { url: 'https://cdn.example.net/x.js' }, response: { status: 200, content: {} }, serverIPAddress: '192.0.2.1' }, // prettier-ignore
          { request: { url: 'https://www.example.org/' }, response: { status: 200, content: { mimeType: 'text/html' } }, _resourceType: 'document' }, // prettier-ignore
        ],
      },
    };
    const read = /** @type {any} */ (readRequests(JSON.stringify(har)));
    expect(read.site).toBe('example.org');
    const data = groupDomains(read.requests, read.site);
    expect(data.groups[0]).toMatchObject({ domain: 'example.org', thirdParty: false });
    expect(data.groups[1]).toMatchObject({ domain: 'example.net', thirdParty: true, ips: ['192.0.2.1'] }); // prettier-ignore
  });

  it('reads JSON requests, reports bad JSON, and makes CSV safe for spreadsheets', () => {
    const read = /** @type {any} */ (readRequests('{"site":"a.example","requests":[{"url":"https://=cmd.example/","ip":"10.0.0.1","type":"script","size":120}]}')); // prettier-ignore
    const data = groupDomains(read.requests, read.site);
    expect(data.groups[0]).toMatchObject({ thirdParty: true, transfer: 120 });
    expect(readRequests('{oops').ok).toBe(false);
    expect(toCsv(groupDomains([{ url: 'https://x.example/', ip: '', type: 'other', transfer: 0 }]))).toContain('x.example'); // prettier-ignore
  });
});

describe('<vt-domains>', () => {
  it('renders both groups, filters in place and defangs', async () => {
    const el = /** @type {any} */ (document.createElement('vt-domains'));
    el.setAttribute('defang', '');
    el.content = LIST;
    document.body.append(el);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const root = el.shadowRoot;
    expect(root.querySelectorAll('.domains-group').length).toBe(2);
    expect(root.textContent).toContain('googletagmanager[.]com');
    expect(root.querySelector('a')).toBeNull();
    const input = root.querySelector('.domains-query');
    input.value = '142.250';
    input.dispatchEvent(new Event('input'));
    expect(root.querySelector('.domains-group.first').hidden).toBe(true);
    expect(root.querySelector('.domains-group.third').hidden).toBe(false);
    root.querySelector('[data-party="first"]').click();
    expect(root.querySelector('.domains-none').hidden).toBe(false);
  });
});
