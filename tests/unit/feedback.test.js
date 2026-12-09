import { afterEach, describe, expect, it, vi } from 'vitest';
import { VtAlert } from '../../src/components/alert/vt-alert.js';
import { VtBanner } from '../../src/components/alert/vt-banner.js';
import { VtEmptyState } from '../../src/components/empty-state/vt-empty-state.js';
import { VtToast } from '../../src/components/toast/vt-toast.js';

for (const [tag, ctor] of /** @type {[string, CustomElementConstructor][]} */ ([
  ['vt-alert', VtAlert], ['vt-banner', VtBanner], ['vt-empty-state', VtEmptyState], ['vt-toast', VtToast],
])) if (!customElements.get(tag)) customElements.define(tag, ctor); // prettier-ignore

/**
 * @param {string} html
 * @returns {any}
 */
function mount(html) {
  document.body.innerHTML = html;
  return document.body.firstElementChild;
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(() => {
  document.body.innerHTML = '';
  vi.useRealTimers();
});

describe('<vt-empty-state>', () => {
  it('shows a heading, the text inside and an action that fires vt-action', async () => {
    const el = mount('<vt-empty-state heading="No invoices" action="Create">Make one.</vt-empty-state>'); // prettier-ignore
    await flush();
    const root = el.shadowRoot;
    expect(root.querySelector('.heading').textContent).toBe('No invoices');
    expect(root.querySelector('.body').hidden).toBe(false);
    const onAction = vi.fn();
    el.addEventListener('vt-action', onAction);
    root.querySelector('button.action').click();
    expect(onAction.mock.calls[0][0].detail).toEqual({ action: 'primary' });
  });

  it('falls back to a default heading, hides an empty text and refuses unsafe links', async () => {
    const el = mount('<vt-empty-state action="Go" action-href="javascript:alert(1)" icon="none"></vt-empty-state>'); // prettier-ignore
    await flush();
    const root = el.shadowRoot;
    expect(root.querySelector('.heading').textContent).toBe('Nothing here yet');
    expect(root.querySelector('.body').hidden).toBe(true);
    expect(root.querySelector('.art').hidden).toBe(true);
    expect(root.querySelector('a')).toBeNull();
    el.setAttribute('action-href', '/new');
    await flush();
    expect(root.querySelector('a.action').getAttribute('href')).toBe('/new');
  });
});

describe('<vt-alert> and <vt-banner>', () => {
  it('picks the role from the type, and says the type in words', async () => {
    const el = mount('<vt-alert type="error" heading="Failed">Try again.</vt-alert>');
    await flush();
    const box = el.shadowRoot.querySelector('.alert');
    expect(box.getAttribute('role')).toBe('alert');
    expect(box.querySelector('.sr-only').textContent).toBe('Error: ');
    el.setAttribute('type', 'success');
    await flush();
    expect(box.getAttribute('role')).toBe('status');
    el.setAttribute('live', 'off');
    await flush();
    expect(box.hasAttribute('role')).toBe(false);
  });

  it('closes with the button unless vt-dismiss is canceled', async () => {
    const el = mount('<vt-alert dismissible text="Saved"></vt-alert>');
    await flush();
    const cancel = (/** @type {Event} */ e) => e.preventDefault();
    el.addEventListener('vt-dismiss', cancel);
    el.shadowRoot.querySelector('.close').click();
    expect(el.hidden).toBe(false);
    el.removeEventListener('vt-dismiss', cancel);
    el.shadowRoot.querySelector('.close').click();
    expect(el.hidden).toBe(true);
    expect(el.open).toBe(false);
    el.show();
    expect(el.open).toBe(true);
  });

  it('renders a banner with the same attributes', async () => {
    const el = mount('<vt-banner type="warning" text="Maintenance" position="sticky"></vt-banner>');
    await flush();
    const bar = el.shadowRoot.querySelector('.banner');
    expect(bar.dataset.type).toBe('warning');
    expect(bar.textContent).toContain('Maintenance');
  });
});

describe('<vt-toast>', () => {
  it('shows toasts that close after their duration, paused on hover', async () => {
    vi.useFakeTimers();
    const el = mount('<vt-toast duration="1s"></vt-toast>');
    const id = el.show({ type: 'success', message: 'Sent', heading: 'Invoice' });
    expect(el.toasts).toEqual([id]);
    expect(el.shadowRoot.querySelector('.item').textContent).toContain('Sent');
    el.setHover(true);
    vi.advanceTimersByTime(5000);
    expect(el.toasts).toEqual([id]);
    el.setHover(false);
    vi.advanceTimersByTime(1100);
    expect(el.toasts).toEqual([]);
  });

  it('fires vt-action then closes, keeps at most max, and replaces by id', () => {
    const el = mount('<vt-toast max="2"></vt-toast>');
    const events = /** @type {any[]} */ ([]);
    el.addEventListener('vt-action', (/** @type {any} */ e) => events.push(['action', e.detail]));
    el.addEventListener('vt-dismiss', (/** @type {any} */ e) => events.push(['dismiss', e.detail]));
    const a = el.show({ message: 'A', action: 'Undo', duration: 0 });
    el.shadowRoot.querySelector('.action').click();
    expect(events).toEqual([
      ['action', { id: a, action: 'primary' }],
      ['dismiss', { id: a, reason: 'action' }],
    ]);
    el.show({ id: 'x', message: 'one' });
    el.show({ id: 'x', message: 'two' });
    expect(el.toasts).toEqual(['x']);
    expect(el.shadowRoot.querySelector('.item').textContent).toContain('two');
    el.show('B');
    el.show('C');
    expect(el.toasts.length).toBe(2);
    expect(el.toasts).not.toContain('x');
  });

  it('adds a stack to the page from VtToast.show()', () => {
    VtToast.show('Hello');
    expect(document.querySelectorAll('vt-toast').length).toBe(1);
    VtToast.show('Again');
    expect(/** @type {any} */ (document.querySelector('vt-toast')).toasts.length).toBe(2);
  });
});

describe('<vt-toast> flash messages', () => {
  it('turns children with data-toast into toasts', async () => {
    const el = mount('<vt-toast><p data-toast data-type="error" data-heading="Failed">Retry <b>later</b></p></vt-toast>'); // prettier-ignore
    await flush();
    expect(el.toasts.length).toBe(1);
    expect(el.children.length).toBe(0);
    const item = el.shadowRoot.querySelector('.item');
    expect(item.dataset.type).toBe('error');
    expect(item.querySelector('b')).toBeNull();
    expect(item.textContent).toContain('Retry later');
  });
});
