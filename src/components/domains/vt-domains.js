// @ts-check
import syntaxCss from '../../styles/syntax.css?raw';
import codeCss from '../../styles/code.css?raw';
import dataCss from '../../styles/data.css?raw';
import domainsCss from '../../styles/domains.css?raw';
import { parseBoolean, parseEnum } from '../../core/attributes.js';
import { VtDataElement } from '../../core/data-element.js';
import { h, uid } from '../../core/dom.js';
import { EVENTS, emit } from '../../core/events.js';
import { defineStrings, formatNumber } from '../../core/i18n.js';
import { formatSize } from '../upload/files.js';
import { groupDomains, readRequests, toCsv } from './domains.js';
import { en as strings, fr as stringsFr } from './strings.js';

defineStrings({ en: strings, fr: stringsFr });

/** @typedef {import('./domains.js').Domains} Domains */
/** @typedef {import('./domains.js').DomainGroup} DomainGroup */
/** @typedef {import('../../core/i18n.js').StringKey} StringKey */

const PARTIES = /** @type {const} */ (['all', 'first', 'third']);

/**
 * The domains and IP addresses a page contacted, from a HAR file (a Lookyloo, Playwright or
 * browser capture), a list of URLs or JSON: grouped by registered domain, split into the site
 * itself and third parties, with the number of requests, the data, the IP addresses and the
 * kinds of resources of each host. Host names are text, never links, and can be defanged.
 *
 * @element vt-domains
 * @since 0.16.0
 *
 * @attr {string} site - The first-party domain. Default: the page of the HAR, or the first URL.
 * @attr {"all"|"first"|"third"} party - Which hosts to show first. Default: `all`.
 * @attr {boolean} defang - Show host names defanged (`example[.]com`).
 * @attr {boolean} filters - The filter box and the party buttons. Default: on.
 *
 * @prop {string} content - The HAR, JSON or list of URLs.
 * @prop {Domains | null} domains - The hosts read, grouped (read-only).
 *
 * @fires vt-ready - Rendered. Detail: `{ type: "domains" }`.
 * @fires vt-filter-change - The filter or the party changed. Detail: `{ query, party, shown }`.
 * @fires vt-error - Loading failure. Detail: `{ message, cause }`.
 *
 * @csspart summary - The totals.
 * @csspart filters - The filter box and party buttons.
 * @csspart group - The table of first-party or third-party domains.
 * @csspart domain - A registered-domain row.
 * @csspart host - A host row.
 *
 * @example
 * <vt-domains variant="full" site="shop.example">
 *   https://shop.example/ 203.0.113.10
 *   https://cdn.shop.example/app.js 203.0.113.20
 *   https://www.googletagmanager.com/gtm.js 142.250.0.1
 * </vt-domains>
 */
export class VtDomains extends VtDataElement {
  static type = 'domains';

  static componentAttributes = Object.freeze(['site', 'party', 'defang', 'filters']);

  static presets = {
    simple: {},
    full: { header: true, dot: true, copy: true, download: true, fullscreen: true },
  };

  static styles = [syntaxCss, codeCss, dataCss, domainsCss];

  constructor() {
    super();
    this.panelId = uid('panel');
    this.query = '';
    /** @type {'all' | 'first' | 'third' | null} */
    this.partyState = null;
  }

  /** @returns {'all' | 'first' | 'third'} */
  get party() {
    return this.partyState ?? parseEnum(this.getAttribute('party'), PARTIES, 'all');
  }

  /** @returns {Domains | null} */
  get domains() {
    const read = readRequests(this.text ?? '');
    if (!read.ok) return null;
    return groupDomains(read.requests, this.getAttribute('site')?.trim() || read.site);
  }

  /**
   * @param {string} host
   * @returns {string}
   */
  shown(host) {
    return parseBoolean(this.getAttribute('defang')) ? host.replace(/\./g, '[.]') : host;
  }

  /** @param {HTMLElement} frame */
  renderContent(frame) {
    const t = this.t;
    const read = readRequests(this.text ?? '');
    const body = h('div', { class: 'body data-body domains-body', part: 'body' });
    const data = read.ok ? groupDomains(read.requests, this.getAttribute('site')?.trim() || read.site) : null; // prettier-ignore
    if (!read.ok) body.append(this.dataNotice(read));
    else if (!data?.groups.length)
      body.append(h('p', { class: 'data-none', text: t('domainsEmpty') })); // prettier-ignore
    else {
      body.classList.toggle(
        'no-data',
        data.groups.every((g) => g.transfer === 0),
      );
      body.append(this.summary(data));
      if (this.flag('filters')) body.append(this.filters());
      for (const third of [false, true]) {
        const groups = data.groups.filter((g) => g.thirdParty === third);
        if (groups.length) body.append(this.table(groups, third));
      }
      body.append(h('p', { class: 'data-none domains-none', text: t('domainsNone'), attrs: { hidden: true, role: 'status' } })); // prettier-ignore
    }
    const { panel, history } = this.previewPanel(body, this.panelId);
    const hosts = () => (data?.groups ?? []).flatMap((g) => g.hosts.map((x) => this.shown(x.host))).join('\n'); // prettier-ignore
    frame.append(
      ...this.chrome({
        badge: 'HOSTS',
        actions: [
          ...history,
          this.editToggleButton(),
          this.fullscreenButton(),
          this.feature('download') && data ? this.downloadButton(() => toCsv(data), this.downloadName('domains.csv'), 'text/csv') : null, // prettier-ignore
          this.feature('copy') && data ? this.copyButton(hosts, t('domainsCopyHosts')) : null,
        ],
      }),
      panel,
    );
    this.editor?.align();
    this.applyFilter(false);
  }

  /**
   * @param {Domains} data
   * @returns {HTMLElement}
   */
  summary(data) {
    const t = this.t;
    const n = (/** @type {number} */ v) => formatNumber(v, this.locale);
    return h(
      'p',
      { class: 'domains-summary', part: 'summary' },
      data.site ? h('span', {}, t('domainsSite', { domain: '' }), h('code', { text: this.shown(data.site) })) : null, // prettier-ignore
      h('span', { text: t('domainsCount', { count: n(data.totals.domains) }) }),
      h('span', { text: t('domainsHosts', { count: n(data.totals.hosts) }) }),
      h('span', { text: t('domainsIps', { count: n(data.totals.ips) }) }),
      h('span', { text: t('domainsRequests', { count: n(data.totals.requests) }) }),
      data.totals.thirdParty ? h('strong', { class: 'third-count', text: t('domainsThirdCount', { count: n(data.totals.thirdParty) }) }) : null, // prettier-ignore
    );
  }

  /** @returns {HTMLElement} */
  filters() {
    const t = this.t;
    const input = /** @type {HTMLInputElement} */ (
      h('input', {
        class: 'domains-query',
        attrs: { type: 'search', value: this.query, placeholder: t('domainsFilter'), 'aria-label': t('domainsFilter'), spellcheck: 'false', 'data-focus-key': 'query' }, // prettier-ignore
        on: {
          input: () => {
            this.query = input.value;
            this.applyFilter(true);
          },
        },
      })
    );
    const labels = { all: t('domainsAll'), first: t('domainsFirst'), third: t('domainsThird') };
    return h(
      'div',
      { class: 'domains-filters', part: 'filters' },
      input,
      h(
        'div',
        { class: 'party', attrs: { role: 'group', 'aria-label': t('domainsParty') } },
        ...PARTIES.map((party) =>
          h('button', {
            class: 'text-btn',
            text: labels[party],
            attrs: { type: 'button', 'aria-pressed': String(this.party === party), 'data-party': party, 'data-focus-key': `party-${party}` }, // prettier-ignore
            on: {
              click: () => {
                this.partyState = party;
                for (const b of this.root.querySelectorAll('[data-party]')) b.setAttribute('aria-pressed', String(b.getAttribute('data-party') === party)); // prettier-ignore
                this.applyFilter(true);
              },
            },
          }),
        ),
      ),
    );
  }

  /**
   * @param {DomainGroup[]} groups
   * @param {boolean} third
   * @returns {HTMLElement}
   */
  table(groups, third) {
    const t = this.t;
    const id = uid(third ? 'third' : 'first');
    const n = (/** @type {number} */ v) => formatNumber(v, this.locale);
    const bytes = (/** @type {number} */ v) => (v > 0 ? formatSize(v, this.locale) : '—');
    const types = (/** @type {string[]} */ list) => list.map((x) => t(/** @type {StringKey} */ (`domainsType_${x}`))).join(', '); // prettier-ignore
    /** @type {HTMLElement[]} */
    const rows = [];
    for (const g of groups) {
      // One row per domain, then its hosts when there are several or the host is not the domain itself.
      const single = g.hosts.length === 1 && g.hosts[0].host === g.domain;
      const search = [g.domain, ...g.hosts.flatMap((x) => [x.host, ...x.ips])].join(' ').toLowerCase(); // prettier-ignore
      rows.push(
        h(
          'tr',
          { class: 'domain-row', part: 'domain', attrs: { 'data-search': search } },
          h('th', { attrs: { scope: 'rowgroup' } }, h('code', { text: this.shown(g.domain) }), single && g.hosts[0].insecure ? this.insecure() : null), // prettier-ignore
          h('td', { class: 'num', text: n(g.requests) }),
          h('td', { class: 'num', text: bytes(g.transfer) }),
          h('td', {}, h('code', { class: 'ips', text: g.ips.join(', ') })),
          h('td', { text: single ? types(g.hosts[0].types) : '' }),
        ),
      );
      if (single) continue;
      for (const x of g.hosts)
        rows.push(
          h(
            'tr',
            { class: 'host-row', part: 'host', attrs: { 'data-search': search } },
            h('th', { attrs: { scope: 'row' } }, h('code', { text: this.shown(x.host) }), x.insecure ? this.insecure() : null), // prettier-ignore
            h('td', { class: 'num', text: n(x.requests) }),
            h('td', { class: 'num', text: bytes(x.transfer) }),
            h('td', {}, h('code', { class: 'ips', text: x.ips.join(', ') })),
            h('td', { text: types(x.types) }),
          ),
        );
    }
    return h(
      'section',
      { class: `domains-group ${third ? 'third' : 'first'}`, part: 'group', attrs: { 'aria-labelledby': id, 'data-party': third ? 'third' : 'first' } }, // prettier-ignore
      h('h3', { attrs: { id }, text: `${third ? t('domainsThird') : t('domainsFirst')} (${n(groups.length)})` }), // prettier-ignore
      h(
        'div',
        { class: 'domains-scroll' },
        h(
          'table',
          { class: 'domains-table', attrs: { 'aria-labelledby': id } },
          h('thead', {}, h('tr', {}, ...[t('domainsHost'), t('domainsRequestsCol'), t('domainsData'), t('domainsIpsCol'), t('domainsTypes')].map((c) => h('th', { attrs: { scope: 'col' }, text: c })))), // prettier-ignore
          h('tbody', {}, ...rows),
        ),
      ),
    );
  }

  /** @returns {HTMLElement} */
  insecure() {
    return h('span', { class: 'tag insecure', text: this.t('domainsInsecure'), attrs: { title: this.t('domainsInsecureTitle') } }); // prettier-ignore
  }

  /**
   * Shows the rows that match the filter and the party, in place (the filter box keeps focus).
   *
   * @param {boolean} notify
   */
  applyFilter(notify) {
    const query = this.query.trim().toLowerCase();
    const party = this.party;
    let shown = 0;
    for (const group of /** @type {NodeListOf<HTMLElement>} */ (
      this.root.querySelectorAll('.domains-group')
    )) {
      // prettier-ignore
      let visible = 0;
      for (const row of /** @type {NodeListOf<HTMLElement>} */ (
        group.querySelectorAll('tbody tr')
      )) {
        // prettier-ignore
        const match = !query || (row.dataset.search ?? '').includes(query);
        row.hidden = !match;
        if (match && row.classList.contains('domain-row')) visible += 1;
      }
      group.hidden = visible === 0 || (party !== 'all' && group.dataset.party !== party);
      if (!group.hidden) shown += visible;
    }
    const none = /** @type {HTMLElement | null} */ (this.root.querySelector('.domains-none'));
    if (none) none.hidden = shown > 0;
    if (notify) emit(this, EVENTS.FILTER_CHANGE, { query: this.query, party, shown });
  }
}
