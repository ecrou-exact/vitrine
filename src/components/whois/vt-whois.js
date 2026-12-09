// @ts-check
import whoisCss from '../../styles/whois.css?raw';
import { parseBoolean, parseEnum } from '../../core/attributes.js';
import { VtBase } from '../../core/base-element.js';
import { whoisFromData } from '../../core/data-formats.js';
import { getConfig } from '../../core/config.js';
import { h, uid } from '../../core/dom.js';
import { CodeEditor } from '../../core/editor.js';
import { EVENTS, emit } from '../../core/events.js';
import { defineStrings, formatNumber } from '../../core/i18n.js';
import { icon } from '../../core/icons.js';
import { createTabs, noticeView } from '../../core/ui.js';
import { en as strings, fr as stringsFr } from './strings.js';
import { check, countryCode, flag, isRedacted, norm, parseWhois, statusKey } from './whois.js';

defineStrings({ en: strings, fr: stringsFr });

/** @typedef {import('./whois.js').Whois} Whois */
/** @typedef {import('./whois.js').Entry} Entry */
/** @typedef {import('./whois.js').Contact} Contact */
/** @typedef {import('./whois.js').WhoisDate} WhoisDate */
/** @typedef {import('./whois.js').Finding} Finding */
/** @typedef {import('../../core/i18n.js').StringKey} StringKey */

const VIEWS = /** @type {const} */ (['details', 'terminal']);
/** @typedef {typeof VIEWS[number]} View */

/** @type {Record<string, string>} */
const ICONS = { bad: 'shield-alert', warn: 'alert', info: 'status-circle' };

const DAY = 86400000;

/** Roles that have a name in the strings. */
const ROLE_NAMES = new Set(['registrant', 'admin', 'tech', 'billing', 'abuse', 'zone', 'noc', 'role', 'person']); // prettier-ignore

/**
 * Shows a WHOIS answer (the output of `whois`, or RDAP JSON) two ways: as the terminal
 * printed it, with keys, comments and answers from each server set apart, and as details:
 * the domain or the network, the registrar, the dates with what is left before expiry, the
 * EPP statuses explained, the name servers, DNSSEC, the contacts with their country flag,
 * the abuse contact, the RPSL objects and findings (expired, expiring, very young, on hold,
 * being deleted). Every line of the answer stays visible: fields the summary does not use
 * are listed under "Other fields", comments and terms under "Notices". Nothing is queried.
 *
 * @element vt-whois
 * @since 0.15.0
 *
 * @attr {"details"|"terminal"} view - The view shown first. Default: `details`.
 * @attr {boolean} checks - Findings about expiry, age, holds and locks. Default: on.
 * @attr {boolean} notices - The notices and terms in the details view. Default: on.
 *
 * @prop {string} content - The WHOIS answer.
 * @prop {Whois} whois - The answer read (read-only).
 * @prop {Finding[]} findings - The findings (read-only), most severe first.
 * @prop {"details"|"terminal"} view - The view shown.
 *
 * @fires vt-ready - Answer rendered. Detail: `{ type: "whois" }`.
 * @fires vt-copy - Answer copied. Detail: `{ text }`.
 * @fires vt-tab-change - The view changed. Detail: `{ tab }`.
 * @fires vt-error - Content too large or loading failure. Detail: `{ message, cause }`.
 *
 * @csspart summary - The name, its kind and the main facts.
 * @csspart findings - The list of findings.
 * @csspart dates - The dates and the registration period.
 * @csspart statuses - The statuses.
 * @csspart name-servers - The name servers.
 * @csspart contacts - The contacts.
 * @csspart objects - The RPSL objects.
 * @csspart other - The fields not used by the summary.
 * @csspart notices - Comments, notices and terms.
 * @csspart terminal - The answer as printed.
 *
 * @example
 * <vt-whois variant="full">
 *   <template>Domain Name: EXAMPLE.COM
 * Registrar: Example Registrar, LLC
 * Registry Expiry Date: 2027-08-13T04:00:00Z</template>
 * </vt-whois>
 */
export class VtWhois extends VtBase {
  static type = 'whois';

  static fromData = whoisFromData;

  static componentAttributes = Object.freeze(['view', 'checks', 'notices']);

  static presets = {
    simple: { tabs: true },
    full: { header: true, dot: true, copy: true, fullscreen: true, tabs: true },
  };

  static styles = [whoisCss];

  static upgradeProperties = ['content', 'view'];

  constructor() {
    super();
    this.panelId = uid('panel');
    /** @type {View | null} */
    this.viewState = null;
    /** @type {{ text: string, whois: Whois } | null} */
    this.parsed = null;
    /** @type {CodeEditor | null} */
    this.editor = null;
    /** @type {ReturnType<typeof setTimeout> | undefined} */
    this.previewTimer = undefined;
  }

  /** @type {Whois} */
  get whois() {
    const text = this.text ?? '';
    if (this.parsed?.text !== text) this.parsed = { text, whois: parseWhois(text) };
    return this.parsed.whois;
  }

  /** @type {Finding[]} */
  get findings() {
    return check(this.whois);
  }

  /** @type {View} */
  get view() {
    return this.viewState ?? parseEnum(this.getAttribute('view'), VIEWS, 'details');
  }

  set view(value) {
    if (!VIEWS.includes(/** @type {View} */ (value))) return;
    this.viewState = /** @type {View} */ (value);
    if (this._connected) this.render();
  }

  /** @param {string} name */
  flag(name) {
    return parseBoolean(this.getAttribute(name)) !== false;
  }

  /** @param {View} view */
  selectView(view) {
    if (view === this.view) return;
    this.viewState = view;
    this.render();
    /** @type {HTMLElement | null} */ (this.root.querySelector(`[data-tab="${view}"]`))?.focus();
    emit(this, EVENTS.TAB_CHANGE, { tab: view });
  }

  /** @param {HTMLElement} frame */
  renderContent(frame) {
    const t = this.t;
    const whois = this.whois;
    const text = this.text ?? '';
    const empty = !text.trim();
    const view = this.view;
    const tabs =
      empty || !this.feature('tabs')
        ? null
        : createTabs({
            tabs: [
              { id: 'details', label: t('whoisDetails'), icon: 'list' },
              { id: 'terminal', label: t('whoisTerminal'), icon: 'terminal' },
            ],
            selected: view,
            label: t('whoisViews'),
            panelId: this.panelId,
            onSelect: (id) => this.selectView(/** @type {View} */ (id)),
          });
    const body = h('div', { class: 'body whois-body', part: 'body', attrs: { tabindex: '0', role: 'region', 'aria-label': this.heading || t(view === 'terminal' ? 'whoisTerminal' : 'whoisDetails') } }); // prettier-ignore
    if (empty) body.append(noticeView(t('whoisNone')));
    else if (view === 'terminal') body.append(this.terminalView(whois));
    else body.append(...this.detailsView(whois));

    const panel = h('div', { class: 'panel', attrs: { id: this.panelId, role: tabs ? 'tabpanel' : null } }); // prettier-ignore
    /** @type {HTMLButtonElement[]} */
    let history = [];
    if (this.editing) {
      const editor = this.createEditor();
      panel.classList.add('whois-edit');
      panel.append(h('div', { class: 'body editor-body', part: 'body source' }, editor.element), body); // prettier-ignore
      history = this.historyButtons(editor);
    } else panel.append(body);

    const actions = [
      ...history,
      this.editToggleButton(),
      this.fullscreenButton(),
      this.feature('copy') && !empty ? this.copyButton(() => text, t('whoisCopy')) : null,
    ];
    frame.append(...this.chrome({ badge: 'WHOIS', tabs, actions }), panel);
    this.editor?.align();
  }

  // ---------------------------------------------------------------- terminal

  /**
   * The answer as printed: line numbers, keys, values, comments and server changes.
   *
   * @param {Whois} whois
   * @returns {HTMLElement}
   */
  terminalView(whois) {
    const rows = whois.lines.map((line) => {
      const number = h('span', { class: 'whois-ln', attrs: { 'aria-hidden': 'true' }, text: String(line.n) }); // prettier-ignore
      if (line.kind === 'field' && line.key !== undefined) {
        const at = line.raw.indexOf(line.key);
        const keyEnd = line.raw.indexOf(':', at + line.key.length);
        if (at >= 0 && keyEnd >= 0) {
          return h(
            'span',
            { class: 'whois-row' },
            number,
            h('span', { text: line.raw.slice(0, at) }),
            h('span', { class: 'whois-k', text: line.raw.slice(at, keyEnd + 1) }),
            h('span', { class: `whois-v${line.value && isRedacted(line.value) ? ' whois-redacted' : ''}`, text: line.raw.slice(keyEnd + 1) }), // prettier-ignore
          );
        }
      }
      const cls = { comment: 'whois-c', server: 'whois-s', text: 'whois-t', blank: '', field: 'whois-v' }[line.kind]; // prettier-ignore
      return h('span', { class: 'whois-row' }, number, h('span', { class: cls, text: line.raw })); // prettier-ignore
    });
    return h('pre', { class: 'whois-terminal', part: 'terminal' }, h('code', {}, ...rows));
  }

  // ---------------------------------------------------------------- details

  /**
   * @param {Whois} whois
   * @returns {HTMLElement[]}
   */
  detailsView(whois) {
    const t = this.t;
    /** @type {(HTMLElement | null)[]} */
    const parts = [this.summaryView(whois)];
    if (this.flag('checks')) {
      const findings = check(whois);
      if (findings.length) parts.push(this.findingsView(findings));
    }
    parts.push(this.datesView(whois));
    if (whois.kind === 'network' || whois.kind === 'asn') parts.push(this.networkView(whois));
    if (whois.statuses.length) parts.push(this.statusesView(whois));
    if (whois.nameServers.length || whois.dnssec) parts.push(this.nameServersView(whois));
    if (whois.contacts.length) parts.push(this.contactsView(whois));
    const objects = whois.records.filter((r) => r.kind && r.kind !== 'person' && r.kind !== 'role' && !r.kind.endsWith('handle') && r.kind !== 'irt'); // prettier-ignore
    if (objects.length) parts.push(this.objectsView(objects, whois));
    // Fields read by none of the above: shown as they are, so nothing is lost.
    const shownInObjects = new Set(objects.flatMap((r) => r.entries.map((e) => e.id)));
    const other = whois.entries.filter((e) => !whois.used.has(e.id) && !shownInObjects.has(e.id)); // prettier-ignore
    if (other.length) parts.push(this.section('other', t('whoisOther'), this.fieldsTable(other, whois))); // prettier-ignore
    if (whois.sources.length > 2) parts.push(this.sourcesView(whois));
    if (this.flag('notices') && whois.notices.length) parts.push(this.noticesView(whois));
    return /** @type {HTMLElement[]} */ (parts.filter(Boolean));
  }

  /**
   * @param {string} part
   * @param {string} title
   * @param {...(HTMLElement | null)} children
   * @returns {HTMLElement}
   */
  section(part, title, ...children) {
    const id = uid('whois-h');
    return h(
      'section',
      { class: `whois-section whois-sec-${part}`, part, attrs: { 'aria-labelledby': id } },
      h('h3', { class: 'whois-h', text: title, attrs: { id } }),
      ...children,
    );
  }

  /**
   * A country with its flag and its name in the interface language.
   *
   * @param {string} value
   * @returns {HTMLElement}
   */
  country(value) {
    const code = countryCode(value);
    let name = value;
    if (code) {
      try {
        const display = new Intl.DisplayNames([this.locale, 'en'], { type: 'region' }).of(code);
        if (display && display !== code) name = `${display} (${code})`;
      } catch {
        // An unknown code is shown as it is.
      }
    }
    const emoji = flag(code);
    return h(
      'span',
      { class: 'whois-country' },
      emoji ? h('span', { class: 'whois-flag', attrs: { 'aria-hidden': 'true' }, text: emoji }) : null, // prettier-ignore
      h('span', { text: name }),
    );
  }

  /**
   * A value: hidden ones are shown as such, with the server's words in a tooltip.
   *
   * @param {string} value
   * @param {string} [cls]
   * @returns {HTMLElement}
   */
  value(value, cls = '') {
    if (isRedacted(value)) {
      return h('span', { class: 'whois-redacted', attrs: { title: value } }, icon('eye-off'), h('span', { text: this.t('whoisRedacted') })); // prettier-ignore
    }
    return h('span', { class: `whois-val ${cls}`.trim(), text: value });
  }

  /**
   * @param {Whois} whois
   * @returns {HTMLElement}
   */
  summaryView(whois) {
    const t = this.t;
    const registrant = whois.contacts.find(({ role }) => role === 'registrant')?.contact;
    const country = whois.country || registrant?.country || '';
    /** @type {[string, HTMLElement | string | null][]} */
    const facts = [
      [whois.kind === 'domain' ? t('whoisRegistrar') : t('whoisOwner'), whois.registrar ? h('span', {}, this.value(whois.registrar), whois.registrarId ? h('span', { class: 'whois-muted', text: ` · ${t('whoisIanaId', { id: whois.registrarId })}` }) : null) : null], // prettier-ignore
      [t('whoisCountry'), country ? this.country(country) : null],
      [t('whoisRegistrarUrl'), whois.registrarUrl ? h('code', { text: whois.registrarUrl }) : null],
      [t('whoisServer'), whois.whoisServer ? h('code', { text: whois.whoisServer }) : null],
      [t('whoisRegistry'), whois.registry ? h('span', { text: whois.registry }) : null],
      [t('whoisHandle'), whois.handle ? h('code', { text: whois.handle }) : null],
      [t('whoisAbuse'), whois.abuse.email || whois.abuse.phone ? h('span', { class: 'whois-abuse' }, whois.abuse.email ? this.value(whois.abuse.email, 'whois-mono') : null, whois.abuse.phone ? this.value(whois.abuse.phone, 'whois-mono') : null) : null], // prettier-ignore
    ];
    return h(
      'header',
      { class: 'whois-summary', part: 'summary' },
      h(
        'div',
        { class: 'whois-title' },
        h('span', { class: `whois-kind k-${whois.kind}`, text: t(/** @type {StringKey} */ (`whoisKind_${whois.kind}`)) }), // prettier-ignore
        h('h2', { class: 'whois-object', text: whois.object || whois.network.range || '—' }),
      ),
      h(
        'dl',
        { class: 'whois-facts' },
        ...facts
          .filter(([, v]) => v)
          .map(([label, v]) => h('div', {}, h('dt', { text: label }), h('dd', {}, v))),
      ),
    );
  }

  /**
   * @param {Finding[]} findings
   * @returns {HTMLElement}
   */
  findingsView(findings) {
    const t = this.t;
    return h(
      'ul',
      { class: 'whois-findings', part: 'findings', attrs: { 'aria-label': t('whoisFindings') } },
      ...findings.map((f) =>
        h(
          'li',
          { class: `whois-finding ${f.level}` },
          h('span', { class: 'whois-level' }, icon(ICONS[f.level]), h('span', { text: t(/** @type {StringKey} */ (`whoisLevel_${f.level}`)) })), // prettier-ignore
          h('span', { text: t(/** @type {StringKey} */ (`whois_${f.id}`), f.params) }),
        ),
      ),
    );
  }

  /**
   * @param {number} time
   * @returns {string} "in 3 months", "6 years ago".
   */
  relative(time) {
    const diff = time - Date.now();
    const days = Math.round(diff / DAY);
    /** @type {[Intl.RelativeTimeFormatUnit, number]} */
    const [unit, value] =
      Math.abs(days) >= 730 ? ['year', Math.round(days / 365)] : Math.abs(days) >= 60 ? ['month', Math.round(days / 30.4)] : ['day', days]; // prettier-ignore
    try {
      return new Intl.RelativeTimeFormat(this.locale, { numeric: 'auto' }).format(value, unit);
    } catch {
      return `${days} d`;
    }
  }

  /**
   * @param {WhoisDate} date
   * @returns {HTMLElement}
   */
  dateValue(date) {
    if (date.time === null) return h('span', { class: 'whois-mono', text: date.raw });
    let shown = date.raw;
    try {
      shown = new Intl.DateTimeFormat(this.locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(date.time); // prettier-ignore
    } catch {
      // The raw value is shown.
    }
    return h(
      'span',
      { class: 'whois-date' },
      h('time', { attrs: { datetime: new Date(date.time).toISOString(), title: date.raw }, text: shown }), // prettier-ignore
      h('span', { class: 'whois-muted', text: this.relative(date.time) }),
    );
  }

  /**
   * @param {Whois} whois
   * @returns {HTMLElement | null}
   */
  datesView(whois) {
    const t = this.t;
    /** @type {[StringKey, WhoisDate | null][]} */
    const items = [
      ['whoisCreated', whois.created],
      ['whoisUpdated', whois.updated],
      ['whoisExpires', whois.expires],
      ['whoisDbUpdated', whois.dbUpdated],
    ];
    const shown = items.filter(([, d]) => d);
    if (!shown.length) return null;
    const created = whois.created?.time;
    const expires = whois.expires?.time;
    let bar = null;
    if (created != null && expires != null && expires > created) {
      const ratio = Math.min(1, Math.max(0, (Date.now() - created) / (expires - created)));
      const left = Math.floor((expires - Date.now()) / DAY);
      const tone = left < 0 ? 'bad' : left <= 30 ? 'warn' : 'ok';
      const fill = h('span', { class: 'whois-life-fill' });
      // Set through the CSSOM: a `style` attribute is refused under a strict CSP.
      fill.style.width = `${(ratio * 100).toFixed(1)}%`;
      bar = h(
        'div',
        { class: `whois-life ${tone}`, attrs: { role: 'img', 'aria-label': `${t('whoisLifetime')}: ${formatNumber(Math.round(ratio * 100), this.locale)} %` } }, // prettier-ignore
        fill,
      );
    }
    return this.section(
      'dates',
      t('whoisDates'),
      h(
        'dl',
        { class: 'whois-dates' },
        ...shown.map(
          ([key, d]) =>
          h('div', { class: key === 'whoisExpires' ? 'whois-expiry' : '' }, h('dt', { text: t(key) }), h('dd', {}, this.dateValue(/** @type {WhoisDate} */ (d)))), // prettier-ignore
        ),
      ),
      bar,
    );
  }

  /**
   * @param {Whois} whois
   * @returns {HTMLElement}
   */
  networkView(whois) {
    const t = this.t;
    const n = whois.network;
    /** @type {[StringKey, string][]} */
    const items = [
      ['whoisRange', n.range],
      ['whoisCidr', n.cidr.join(', ')],
      ['whoisNetName', n.name],
      ['whoisNetType', n.type],
      ['whoisOrigin', n.origin.join(', ')],
      ['whoisParent', n.parent],
    ];
    const typeKey = statusKey(n.type);
    return this.section(
      'network',
      t('whoisNetwork'),
      h(
        'dl',
        { class: 'whois-grid' },
        ...items
          .filter(([, v]) => v)
          .map(([key, v]) =>
            h(
              'div',
              {},
              h('dt', { text: t(key) }),
              h('dd', {}, h('code', { text: v }), key === 'whoisNetType' && typeKey ? h('span', { class: 'whois-muted', text: t(/** @type {StringKey} */ (`whoisEpp_${typeKey}`)) }) : null), // prettier-ignore
            ),
          ),
      ),
    );
  }

  /**
   * @param {Whois} whois
   * @returns {HTMLElement}
   */
  statusesView(whois) {
    const t = this.t;
    return this.section(
      'statuses',
      t('whoisStatuses'),
      h(
        'ul',
        { class: 'whois-statuses' },
        ...whois.statuses.map((s) => {
          const key = statusKey(s.code);
          const k = norm(s.code);
          const tone = /hold|pendingdelete|redemption/.test(k) ? 'bad' : /prohibited|locked/.test(k) ? 'lock' : /pending|period/.test(k) ? 'warn' : ''; // prettier-ignore
          return h(
            'li',
            { class: `whois-status ${tone}` },
            h('code', { class: 'whois-chip', text: s.code }),
            key ? h('span', { text: t(/** @type {StringKey} */ (`whoisEpp_${key}`)) }) : null,
          );
        }),
      ),
    );
  }

  /**
   * @param {Whois} whois
   * @returns {HTMLElement}
   */
  nameServersView(whois) {
    const t = this.t;
    return this.section(
      'name-servers',
      t('whoisNameServers'),
      whois.nameServers.length
        ? h(
            'ul',
            { class: 'whois-ns' },
            ...whois.nameServers.map(
              (ns) =>
              h('li', {}, h('code', { text: ns.name }), ...ns.addresses.map((a) => h('code', { class: 'whois-muted', text: a }))), // prettier-ignore
            ),
          )
        : null,
      whois.dnssec
        ? h(
            'p',
            {
              class: `whois-dnssec ${whois.signed === true ? 'on' : whois.signed === false ? 'off' : ''}`,
            },
            icon(
              whois.signed === true
                ? 'shield-check'
                : whois.signed === false
                  ? 'shield-alert'
                  : 'key',
            ),
            h('span', { text: `${t('whoisDnssec')} · ${whois.signed === true ? t('whoisSigned') : whois.signed === false ? t('whoisUnsigned') : whois.dnssec}` }), // prettier-ignore
            whois.signed !== null ? h('code', { class: 'whois-muted', text: whois.dnssec }) : null,
          )
        : null,
    );
  }

  /**
   * @param {string} role
   * @returns {string}
   */
  roleName(role) {
    const [base, title] = role.split(/:(.*)/s);
    const name = ROLE_NAMES.has(base) ? this.t(/** @type {StringKey} */ (`whoisRole_${base}`)) : base; // prettier-ignore
    return title ? `${name} · ${title}` : name;
  }

  /**
   * @param {Whois} whois
   * @returns {HTMLElement}
   */
  contactsView(whois) {
    const t = this.t;
    return this.section(
      'contacts',
      t('whoisContacts'),
      h(
        'div',
        { class: 'whois-contacts' },
        ...whois.contacts.map(({ role, contact }) => this.contactCard(role, contact)),
      ),
    );
  }

  /**
   * A contact: name, organization, address with the flag of its country, phone, email, and
   * any other field of it, so none is lost.
   *
   * @param {string} role
   * @param {Contact} c
   * @returns {HTMLElement}
   */
  contactCard(role, c) {
    const t = this.t;
    const address = [...c.street, [c.postal, c.city].filter(Boolean).join(' '), c.state].filter(Boolean); // prettier-ignore
    /** @type {[StringKey, HTMLElement | null][]} */
    const rows = [
      ['whoisName', c.name ? this.value(c.name) : null],
      ['whoisOrganization', c.organization ? this.value(c.organization) : null],
      ['whoisAddress', address.length ? h('span', { class: 'whois-address' }, ...address.map((line) => this.value(line))) : null], // prettier-ignore
      ['whoisCountry', c.country ? this.country(c.country) : null],
      ['whoisPhone', c.phone ? this.value(c.phone, 'whois-mono') : null],
      ['whoisFax', c.fax ? this.value(c.fax, 'whois-mono') : null],
      ['whoisEmail', c.email ? this.value(c.email, 'whois-mono') : null],
      ['whoisContactHandle', c.handle ? h('code', { text: c.handle }) : null],
    ];
    const known = new Set([c.name, c.organization, ...c.street, c.city, c.state, c.postal, c.country, c.email, c.handle].filter(Boolean)); // prettier-ignore
    // Fields of the contact the card has no row for (phone extensions are in the phone).
    const extra = c.entries.filter((e) => e.value && !known.has(e.value) && !c.phone.includes(e.value) && !c.fax.includes(e.value)); // prettier-ignore
    const code = countryCode(c.country);
    return h(
      'article',
      { class: `whois-contact${c.redacted ? ' is-redacted' : ''}` },
      h(
        'h4',
        {},
        code && flag(code) ? h('span', { class: 'whois-flag', attrs: { 'aria-hidden': 'true' }, text: flag(code) }) : icon('user'), // prettier-ignore
        h('span', { text: this.roleName(role) }),
      ),
      h(
        'dl',
        {},
        ...rows.filter(([, v]) => v).map(([key, v]) => h('div', {}, h('dt', { text: t(key) }), h('dd', {}, v))), // prettier-ignore
        ...extra.map((e) => h('div', {}, h('dt', { text: e.key }), h('dd', {}, this.value(e.value)))), // prettier-ignore
      ),
    );
  }

  /**
   * RPSL objects (inetnum, route, aut-num, organisation…), every field shown.
   *
   * @param {import('./whois.js').WhoisRecord[]} objects
   * @param {Whois} whois
   * @returns {HTMLElement}
   */
  objectsView(objects, whois) {
    return this.section(
      'objects',
      this.t('whoisObjects'),
      h(
        'div',
        { class: 'whois-objects' },
        ...objects.map((r) =>
          h(
            'article',
            { class: 'whois-object-card' },
            h('h4', {}, h('span', { class: 'whois-chip', text: r.entries[0]?.key ?? r.kind }), h('code', { text: r.title })), // prettier-ignore
            this.fieldsTable(r.entries.slice(1), whois, false),
          ),
        ),
      ),
    );
  }

  /**
   * @param {Entry[]} entries
   * @param {Whois} whois
   * @param {boolean} [lines] - Show the line number.
   * @returns {HTMLElement}
   */
  fieldsTable(entries, whois, lines = true) {
    const t = this.t;
    return h(
      'div',
      { class: 'whois-scroll' },
      h(
        'table',
        { class: 'whois-table' },
        h(
          'thead',
          { class: lines ? '' : 'whois-sr' },
          h(
            'tr',
            {},
            h('th', { attrs: { scope: 'col' }, text: t('whoisField') }),
            h('th', { attrs: { scope: 'col' }, text: t('whoisValue') }),
            lines ? h('th', { attrs: { scope: 'col' }, text: t('whoisLine') }) : null,
          ),
        ),
        h(
          'tbody',
          {},
          ...entries.map((e) =>
            h(
              'tr',
              {},
              h('th', { attrs: { scope: 'row' } }, e.group ? h('span', { class: 'whois-muted', text: `${e.group} › ` }) : null, h('span', { text: e.key })), // prettier-ignore
              h('td', {}, /country$/i.test(e.key) && countryCode(e.value) ? this.country(e.value) : this.value(e.value)), // prettier-ignore
              lines ? h('td', { class: 'whois-muted whois-mono', text: String(e.line) }) : null,
            ),
          ),
        ),
      ),
    );
  }

  /**
   * The servers that answered, when `whois` followed a referral.
   *
   * @param {Whois} whois
   * @returns {HTMLElement}
   */
  sourcesView(whois) {
    const t = this.t;
    const list = whois.sources.filter((s) => s.server || whois.entries.some((e) => e.source === s.id)); // prettier-ignore
    return this.section(
      'sources',
      t('whoisSources'),
      h(
        'ol',
        { class: 'whois-sources' },
        ...list.map(
          (s, i) =>
          h('li', {}, h('span', { text: t('whoisSource', { n: formatNumber(i + 1, this.locale) }) }), s.server ? h('code', { text: s.server }) : null, h('span', { class: 'whois-muted', text: `${t('whoisLine')} ${s.first}` })), // prettier-ignore
        ),
      ),
    );
  }

  /**
   * @param {Whois} whois
   * @returns {HTMLElement}
   */
  noticesView(whois) {
    const t = this.t;
    return h(
      'details',
      { class: 'whois-section whois-notices', part: 'notices' },
      h('summary', {}, h('span', { text: t('whoisNotices') }), h('span', { class: 'whois-count', text: formatNumber(whois.notices.length, this.locale) })), // prettier-ignore
      h(
        'ol',
        {},
        ...whois.notices.map((n) => h('li', { attrs: { value: String(n.line) } }, h('span', { text: n.text }))), // prettier-ignore
      ),
    );
  }

  // ---------------------------------------------------------------- editing

  /** @returns {CodeEditor} */
  createEditor() {
    this.editor?.destroy();
    this.editor = new CodeEditor({
      text: this.text ?? '',
      language: 'plaintext',
      lineNumbers: true,
      wrap: false,
      highlightLimit: getConfig().highlightLimit,
      label: this.heading || this.t('editor'),
      placeholder: this.getAttribute('placeholder') ?? undefined,
      onInput: (text) => this.edited(text),
      onChange: (text) => emit(this, EVENTS.CHANGE, { value: text }),
      history: this.editHistory ?? undefined,
    });
    return this.editor;
  }

  contentEdited() {
    clearTimeout(this.previewTimer);
    this.previewTimer = setTimeout(() => this.render(), 250);
  }
}
