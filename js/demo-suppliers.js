// Demo: Suppliers Platform, add a supplier.
// Ported from demo-add-supplier.design.html renderVals().
import { createDemo, esc, windowBar } from './demo-core.js';

// Fictional existing suppliers used by the duplicate check.
const EXIST = [
  { n: 'Padma Path Bali', c: 'SUP-000005', w: 'Indonesia, Bali · DMC' },
  { n: 'Aerolink Assist', c: 'SUP-000013', w: 'Kuwait · Meet & Assist' },
  { n: 'Kingsway Coaches', c: 'SUP-000012', w: 'France · Transport' },
  { n: 'Ararat Gate Travel', c: 'SUP-000010', w: 'Armenia · DMC' }
];
const AREAS = ['Georgia', 'Armenia', 'Indonesia', 'France', 'Netherlands', 'Europe (region)', 'Asia (region)', 'Worldwide'];
const LABELS = ['Details', 'Services & coverage', 'Contacts', 'Review & save'];
const COUNTRIES = ['Indonesia', 'Georgia', 'France', 'Netherlands', 'Kuwait', 'Egypt'];
const SERVICES = ['DMC', 'Hotel', 'Transport', 'Meet & Assist'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const norm = (x) => x.trim().toLowerCase().replace(/\s+/g, ' ');
const emailOk = (S) => S.email === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(S.email);
const options = (list, cur) => list.map((o) => `<option${o === cur ? ' selected' : ''}>${esc(o)}</option>`).join('');

function stepOne(S) {
  const nameErr = S.tried && !S.name.trim();
  return `
    <div class="d-grid">
      <label class="d-field">Supplier name *
        <input class="d-input" id="sup-name" data-input="name" data-key="name" value="${esc(S.name)}" placeholder="e.g. Padma Path Bali" autocomplete="off" aria-required="true"${nameErr ? ' aria-invalid="true" aria-describedby="sup-name-err"' : ''}>
      </label>
      <label class="d-field">Country (head office) *
        <select class="d-input" data-input="country" data-key="country">${options(COUNTRIES, S.country)}</select>
      </label>
    </div>
    <p class="d-hint">Tip: type an existing name like <strong>Padma Path Bali</strong> to see the duplicate check.</p>
    ${nameErr ? '<p class="d-error" id="sup-name-err">Supplier name is required.</p>' : ''}
    ${S.dup ? `
    <div class="dup" role="alert">
      <div class="dup-title">Possible duplicate</div>
      <div class="dup-text">A supplier with the same name already exists:</div>
      <div class="dup-record"><strong>${esc(S.dup.n)}</strong> · <span class="mono">${esc(S.dup.c)}</span> · ${esc(S.dup.w)}</div>
      <div class="dup-actions">
        <button type="button" class="d-btn-sec d-btn-sm" data-action="editName" data-key="editName">Change the name</button>
        <button type="button" class="d-btn d-btn-sm" data-action="continueAnyway" data-key="continueAnyway">Different company, continue</button>
      </div>
    </div>` : ''}`;
}

function stepTwo(S) {
  const areaErr = S.tried && S.areas.length === 0;
  const chips = AREAS.map((a) => {
    const on = S.areas.indexOf(a) >= 0;
    return `<button type="button" class="d-chip" aria-pressed="${on}" data-action="area" data-area="${esc(a)}" data-key="area-${AREAS.indexOf(a)}">${esc(a)}</button>`;
  }).join('');
  return `
    <label class="d-field sup-service">Service *
      <select class="d-input" data-input="service" data-key="service">${options(SERVICES, S.service)}</select>
    </label>
    <div class="sup-areas" role="group" aria-labelledby="sup-areas-label"${areaErr ? ' aria-describedby="sup-areas-err"' : ''}>
      <div class="sup-areas-label" id="sup-areas-label">Serves in (pick from the list, no free text)</div>
      <div class="d-chips">${chips}</div>
    </div>
    ${areaErr ? '<p class="d-error" id="sup-areas-err">Pick at least one country or region.</p>' : ''}`;
}

function stepThree(S) {
  const emailErr = S.tried && !emailOk(S);
  return `
    <div class="d-grid">
      <label class="d-field">Primary contact
        <input class="d-input" data-input="contact" data-key="contact" value="${esc(S.contact)}" placeholder="Full name" autocomplete="off">
      </label>
      <label class="d-field">Email
        <input class="d-input" type="text" inputmode="email" data-input="email" data-key="email" value="${esc(S.email)}" placeholder="name@company.com" autocomplete="off"${emailErr ? ' aria-invalid="true" aria-describedby="sup-email-err"' : ''}>
      </label>
    </div>
    ${emailErr ? '<p class="d-error" id="sup-email-err">That email doesn\'t look right. Check it and try again.</p>' : ''}
    <p class="d-hint">Contacts are stored as separate records, not mixed into one cell like the old sheets.</p>`;
}

function stepFour(S) {
  const contactLine = S.contact ? S.contact + (S.email ? ' · ' + S.email : '') : 'None yet (flagged on the data-quality view)';
  return `
    <dl class="review">
      <dt>Name</dt><dd><strong>${esc(S.name)}</strong></dd>
      <dt>Head office</dt><dd>${esc(S.country)}</dd>
      <dt>Service</dt><dd>${esc(S.service)}</dd>
      <dt>Serves in</dt><dd>${esc(S.areas.join(', '))}</dd>
      <dt>Contact</dt><dd>${esc(contactLine)}</dd>
    </dl>`;
}

function savedView(S) {
  const d = new Date();
  const today = d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  return `
    <div class="saved-box">
      <div class="saved-check" aria-hidden="true">✓</div>
      <div class="saved-title">${esc(S.name)} saved</div>
      <div class="saved-code">${'SUP-' + String(S.seq).padStart(6, '0')}</div>
      <div class="saved-note">Change logged: created by you, ${today}. Editors can't delete it later.</div>
    </div>`;
}

function view(S) {
  const step = S.step;
  const saved = step === 5;
  const steps = LABELS.map((l, i) => {
    const n = i + 1;
    const done = n < step || saved;
    const cur = n === step;
    return `<li class="wiz-step${done ? ' done' : cur ? ' current' : ''}"${cur ? ' aria-current="step"' : ''}>
      <span class="wiz-num" aria-hidden="true">${done ? '✓' : n}</span><span class="wiz-label">${esc(l)}${done ? '<span class="visually-hidden"> (done)</span>' : ''}</span></li>`;
  }).join('');

  const body = saved ? savedView(S) : [stepOne, stepTwo, stepThree, stepFour][step - 1](S);
  const bodyLabel = saved ? 'Supplier saved' : 'Step ' + step + ' of 4: ' + LABELS[step - 1];

  return `<div class="demo">
    ${windowBar('Suppliers Platform', 'New supplier', 'Role: Editor')}
    <ol class="wiz-steps" aria-label="Progress">${steps}</ol>
    <div class="wiz-body" tabindex="-1" data-key="home" role="group" aria-label="${esc(bodyLabel)}">${body}</div>
    <div class="wiz-foot">
      <span class="wiz-foot-note">${saved ? 'Saved to SharePoint with full version history.' : 'Step ' + step + ' of 4'}</span>
      <div class="wiz-foot-btns">
        ${step > 1 && !saved ? '<button type="button" class="d-btn-sec d-btn-sm" data-action="back" data-key="back">Back</button>' : ''}
        <button type="button" class="d-btn d-btn-sm" data-action="next" data-key="next">${saved ? 'Add another supplier' : step === 4 ? 'Save supplier' : 'Next'}</button>
      </div>
    </div>
  </div>`;
}

const actions = {
  name(ctx, el) { ctx.setState({ name: el.value, dup: null, dupOk: false }); },
  country(ctx, el) { ctx.setState({ country: el.value }); },
  service(ctx, el) { ctx.setState({ service: el.value }); },
  contact(ctx, el) { ctx.setState({ contact: el.value }); },
  email(ctx, el) { ctx.setState({ email: el.value }); },
  area(ctx, el) {
    const a = el.dataset.area;
    const S = ctx.state;
    const on = S.areas.indexOf(a) >= 0;
    ctx.setState({ areas: on ? S.areas.filter((x) => x !== a) : S.areas.concat([a]) });
  },
  editName(ctx) { ctx.setState({ dup: null }, 'name'); },
  continueAnyway(ctx) { ctx.setState({ dup: null, dupOk: true, step: 2 }, 'home'); },
  back(ctx) { ctx.setState({ step: ctx.state.step - 1, tried: false, dup: null }, 'home'); },
  next(ctx) {
    const S = ctx.state;
    const step = S.step;
    if (step === 5) {
      ctx.setState({ step: 1, name: '', areas: [], contact: '', email: '', dup: null, dupOk: false, tried: false, seq: S.seq + 1 }, 'name');
      return;
    }
    if (step === 1) {
      if (!S.name.trim()) { ctx.setState({ tried: true }, 'name'); return; }
      const hit = EXIST.find((e) => norm(e.n) === norm(S.name));
      if (hit && !S.dupOk) { ctx.setState({ dup: hit }); return; }
    }
    if (step === 2 && S.areas.length === 0) { ctx.setState({ tried: true }); ctx.announce('Pick at least one country or region.'); return; }
    if (step === 3 && !emailOk(S)) { ctx.setState({ tried: true }, 'email'); return; }
    ctx.setState({ step: step + 1, tried: false, dup: null }, step === 4 ? 'next' : 'home');
    if (step === 4) ctx.announce(S.name + ' saved as SUP-' + String(S.seq).padStart(6, '0') + '.');
  }
};

export function mountSuppliers(host) {
  return createDemo(host, {
    state: { step: 1, name: '', country: 'Indonesia', service: 'DMC', areas: [], contact: '', email: '', dup: null, dupOk: false, tried: false, seq: 14 },
    view,
    actions
  });
}

const host = document.querySelector('[data-demo="suppliers"]');
if (host) mountSuppliers(host);
