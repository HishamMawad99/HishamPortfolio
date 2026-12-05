// Demo: OPS Requests, log a customer request.
// Ported from demo-log-request.design.html renderVals().
import { createDemo, esc, windowBar } from './demo-core.js';

const MAIL = {
  'Crescent Bay Holdings': 'travel@crescentbay.co',
  'Lotusfield Events': 'bookings@lotusfield.co',
  'Amberline Pharma': 'admin@amberline.co',
  'Dunecrest Energy': 'travel@dunecrest.co'
};
const CUSTOMERS = Object.keys(MAIL);
const SERVICES = ['Hotel', 'Flights', 'Transport', 'Meet & Assist', 'MICE', 'Package'];
const SCOPES = ['International', 'Domestic'];

const options = (list, cur) => list.map((o) => `<option${o === cur ? ' selected' : ''}>${esc(o)}</option>`).join('');

function today() {
  const d = new Date();
  return {
    yy: String(d.getFullYear()).slice(2),
    mm: String(d.getMonth() + 1).padStart(2, '0'),
    dd: String(d.getDate()).padStart(2, '0')
  };
}

function formView(S) {
  const scopes = SCOPES.map((s) => `<button type="button" aria-pressed="${s === S.scope}" data-action="scope" data-scope="${s}" data-key="scope-${s}">${s}</button>`).join('');
  return `
    <div class="ops-title">Log a customer request</div>
    <div class="ops-sub">Four fields. Faster than writing the reply email.</div>
    <div class="d-grid d-grid-200 ops-form">
      <label class="d-field">Customer
        <select class="d-input" data-input="customer" data-key="customer">${options(CUSTOMERS, S.customer)}</select>
      </label>
      <label class="d-field">Customer email
        <input class="d-input" type="text" inputmode="email" autocomplete="off" data-input="email" data-key="email" value="${esc(S.email)}">
      </label>
      <label class="d-field">Service
        <select class="d-input" data-input="service" data-key="service">${options(SERVICES, S.service)}</select>
      </label>
      <fieldset class="scope-set"><legend>Scope</legend>
        <div class="segmented">${scopes}</div>
      </fieldset>
    </div>
    <button type="button" class="d-btn ops-save" data-action="save" data-key="save">Save request</button>`;
}

function savedView(S) {
  const last = S.log[0];
  const { yy, mm, dd } = today();
  return `
    <div class="ops-saved">
      <div class="ops-saved-lead">Request saved. Put this in the email subject:</div>
      <div class="ref-box">
        <span class="ref-code">${esc(last ? last.ref : '')}</span>
        <button type="button" class="copy-btn${S.copied ? ' copied' : ''}" data-action="copy" data-key="copy">${S.copied ? 'Copied ✓' : 'Copy'}</button>
      </div>
      <div class="ops-saved-note">Date built in (${dd}/${mm}/${yy}), then its place in the day: #${last ? String(S.log.length).padStart(3, '0') : ''}.</div>
      <button type="button" class="d-btn-sec ops-again" data-action="again" data-key="again">Log another request</button>
    </div>`;
}

function view(S) {
  const n = S.log.length;
  const items = S.log.map((r) => `
    <li class="log-item">
      <div class="log-item-top"><span class="log-ref">${esc(r.ref)}</span><span class="badge-awaiting">Awaiting</span></div>
      <div class="log-line">${esc(r.line)}</div>
    </li>`).join('');
  return `<div class="demo">
    ${windowBar('OPS Requests', 'New request', 'Role: Agent')}
    <div class="demo-split">
      <div class="demo-main">${S.saved ? savedView(S) : formView(S)}</div>
      <div class="demo-side">
        <div class="log-head"><div class="log-title" id="ops-log-title">Today's log</div><div class="log-count">${n + (n === 1 ? ' request' : ' requests')}</div></div>
        ${n === 0 ? '<p class="log-empty">Nothing logged yet. Save a request and it shows up here as Awaiting a booking file number.</p>' : ''}
        ${n ? `<ul class="log-list" aria-labelledby="ops-log-title">${items}</ul>` : ''}
      </div>
    </div>
  </div>`;
}

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).catch(() => legacyCopy(text));
  }
  return Promise.resolve(legacyCopy(text));
}

function legacyCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  ta.remove();
  return ok;
}

const actions = {
  customer(ctx, el) { ctx.setState({ customer: el.value, email: MAIL[el.value] }); },
  email(ctx, el) { ctx.setState({ email: el.value }); },
  service(ctx, el) { ctx.setState({ service: el.value }); },
  scope(ctx, el) { ctx.setState({ scope: el.dataset.scope }); },
  save(ctx) {
    const S = ctx.state;
    const { yy, mm, dd } = today();
    const ref = 'Req-' + yy + mm + dd + String(S.log.length + 1).padStart(3, '0');
    ctx.setState({ saved: true, copied: false, log: [{ ref, line: S.customer + ' · ' + S.service + ' · ' + S.scope }].concat(S.log) }, 'copy');
    ctx.announce('Request saved. Reference ' + ref + '.');
  },
  copy(ctx) {
    const last = ctx.state.log[0];
    if (!last) return;
    copyText(last.ref);
    ctx.setState({ copied: true });
    ctx.announce('Copied ' + last.ref + ' to the clipboard.');
  },
  again(ctx) { ctx.setState({ saved: false, copied: false }, 'customer'); }
};

export function mountOps(host) {
  return createDemo(host, {
    state: { customer: 'Crescent Bay Holdings', email: 'travel@crescentbay.co', service: 'Hotel', scope: 'International', saved: false, copied: false, log: [] },
    view,
    actions
  });
}

const host = document.querySelector('[data-demo="ops"]');
if (host) mountOps(host);
