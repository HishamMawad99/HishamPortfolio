// Demo: Nirvana People, HR leave request.
// Ported from demo-hr-leave.design.html renderVals().
import { createDemo, esc, windowBar } from './demo-core.js';

const START_BALANCE = 14.5;

const GROUPS = [
  { id: 'leave', label: 'Leave', hint: 'Full days off', types: ['annual', 'sick', 'emergency', 'unpaid'] },
  { id: 'partial', label: 'Partial day', hint: '½, ¼ day, early excuse', types: ['half', 'quarter', 'early'] },
  { id: 'work', label: 'Work', hint: 'Mission, WFH', types: ['mission', 'wfh'] }
];

const T = {
  annual: { label: 'Annual leave', unit: 'days', deduct: true },
  sick: { label: 'Sick leave', unit: 'days', deduct: false, why: 'Sick leave is tracked, never deducted.' },
  emergency: { label: 'Emergency leave', unit: 'days', deduct: true },
  unpaid: { label: 'Unpaid leave', unit: 'days', deduct: false, why: 'Unpaid leave is tracked, never deducted.' },
  half: { label: 'Half day', unit: 'fixed', value: 0.5, deduct: true },
  quarter: { label: 'Quarter day', unit: 'fixed', value: 0.25, deduct: true },
  early: { label: 'Early excuse', unit: 'hours', deduct: false, why: 'Early excuses are logged in hours, not deducted.' },
  mission: { label: 'Mission outside', unit: 'days', deduct: false, why: 'Work requests are tracked, never deducted.' },
  wfh: { label: 'Work from home', unit: 'days', deduct: false, why: 'Work requests are tracked, never deducted.' }
};

const fmt = (n) => String(Math.round(n * 100) / 100);

function derive(S) {
  const t = T[S.type];
  const qty = t.unit === 'fixed' ? t.value : S.amount;
  const amountText = t.unit === 'hours'
    ? qty + (qty === 1 ? ' hour' : ' hours')
    : qty + (qty === 1 ? ' day' : ' days');
  const after = t.deduct ? START_BALANCE - qty : START_BALANCE;
  const people = S.merged
    ? [['You', 'Employee'], ['Omar Nabil', 'Manager + Head of Dept'], ['HR team', 'Final approval']]
    : [['You', 'Employee'], ['Omar Nabil', 'Direct manager'], ['Hany Saleh', 'Head of department'], ['HR team', 'Final approval']];
  const total = people.length;
  const done = S.step >= total;
  const max = t.unit === 'hours' ? 3 : 10;
  return { t, qty, amountText, after, people, total, done, max };
}

function formView(S, d) {
  const { t } = d;
  const curGroup = GROUPS.find((g) => g.id === S.group);
  const groups = GROUPS.map((g) => `
    <button type="button" class="hr-group" aria-pressed="${g.id === S.group}" data-action="group" data-id="${g.id}" data-key="group-${g.id}">
      <span class="hr-group-label">${esc(g.label)}</span><span class="hr-group-hint">${esc(g.hint)}</span>
    </button>`).join('');
  const types = curGroup.types.map((id) => `
    <button type="button" class="d-chip" aria-pressed="${id === S.type}" data-action="type" data-id="${id}" data-key="type-${id}">${esc(T[id].label)}</button>`).join('');

  const amount = t.unit !== 'fixed'
    ? `<div class="stepper" role="group" aria-labelledby="hr-amount-label">
         <button type="button" aria-label="Less" data-action="dec" data-key="dec">−</button>
         <span class="stepper-value">${esc(d.amountText)}</span>
         <button type="button" aria-label="More" data-action="inc" data-key="inc">+</button>
       </div>`
    : `<span class="fixed-amount">${esc(d.amountText)} <small>· fixed</small></span>`;

  const approvers = d.people.slice(1).map((p) => `<li>${esc(p[0])} <span class="d-muted">· ${esc(p[1])}</span></li>`).join('');

  return `
  <div class="demo-split">
    <div class="demo-main stack-20">
      <div role="group" aria-labelledby="hr-need-label">
        <div class="d-label" id="hr-need-label">What do you need?</div>
        <div class="hr-groups">${groups}</div>
      </div>
      <div role="group" aria-labelledby="hr-type-label">
        <div class="d-label" id="hr-type-label">Request type</div>
        <div class="d-chips">${types}</div>
      </div>
      <div class="hr-amount">
        <div class="d-label" id="hr-amount-label">${t.unit === 'hours' ? 'Hours' : 'Duration'}</div>
        ${amount}
      </div>
      <label class="d-check"><input type="checkbox" data-input="merged" data-key="merged"${S.merged ? ' checked' : ''}>My direct manager is also my head of department</label>
    </div>
    <div class="demo-side stack-20">
      <div class="d-panel">
        <div class="d-panel-title">Balance impact</div>
        <div class="impact-row"><span class="impact-num">14.5</span><span aria-hidden="true" class="d-muted">→</span><span class="visually-hidden">after:</span><span class="impact-num ${t.deduct ? 'deduct' : 'keep'}">${fmt(d.after)}</span></div>
        <div class="impact-note">${esc(t.deduct ? 'Nothing is deducted until HR gives final approval.' : t.why)}</div>
      </div>
      <div class="d-panel">
        <div class="d-panel-title" id="hr-who-label">Who approves</div>
        <ol class="approver-list" aria-labelledby="hr-who-label">${approvers}</ol>
      </div>
      <button type="button" class="d-btn" data-action="submit" data-key="submit">Submit request</button>
    </div>
  </div>`;
}

function trackView(S, d) {
  const steps = d.people.map((p, i) => {
    const isDone = i < S.step;
    const cur = i === S.step;
    const status = isDone ? (i === 0 ? 'Submitted' : 'Approved') : cur ? 'Waiting for approval' : 'Not reached yet';
    return `
      <li class="step${isDone ? ' done' : cur ? ' current' : ''}">
        <div class="step-rail" aria-hidden="true"><span class="step-mark">${isDone ? '✓' : ''}</span><span class="step-line"></span></div>
        <div class="step-body"><div class="step-name">${esc(p[0])} <span>· ${esc(p[1])}</span></div><div class="step-status">${status}</div></div>
      </li>`;
  }).join('');

  const pill = d.done
    ? '<span class="pill pill-ok">Approved</span>'
    : `<span class="pill pill-pending">Pending · step ${S.step} of ${d.total - 1}</span>`;

  const log = d.done
    ? (d.t.deduct ? 'HR approved. ' + fmt(d.qty) + ' deducted, Sara notified.' : 'HR approved. Logged, balance untouched.')
    : 'Routed to ' + d.people[S.step][0] + '. Balance unchanged so far.';

  return `
  <div class="demo-pad">
    <div class="track-head">
      <div><div class="d-caption">Where your request is now</div><div class="track-summary" tabindex="-1" data-key="home">${esc(d.t.label + ' · ' + d.amountText)}</div></div>
      ${pill}
    </div>
    <ol class="steps">${steps}</ol>
    <div class="balance-box">
      <div><div class="d-caption">Annual balance</div><div class="balance-num">${d.done ? fmt(d.after) : '14.5'} <small>days</small></div></div>
      <div class="balance-log">${esc(log)}</div>
    </div>
    <div class="d-actions">
      <button type="button" class="d-btn-sec" data-action="reset" data-key="reset">New request</button>
      ${d.done ? '' : `<button type="button" class="d-btn" data-action="advance" data-key="advance">Approve as ${esc(d.people[S.step][0])}</button>`}
    </div>
  </div>`;
}

function view(S) {
  const d = derive(S);
  return `<div class="demo">
    ${windowBar('Nirvana People', S.phase === 'form' ? 'New request' : 'My requests', 'Signed in as Sara · Finance')}
    ${S.phase === 'form' ? formView(S, d) : trackView(S, d)}
  </div>`;
}

const actions = {
  group(ctx, el) {
    const g = GROUPS.find((x) => x.id === el.dataset.id);
    ctx.setState({ group: g.id, type: g.types[0], amount: g.id === 'partial' ? 1 : 3 });
  },
  type(ctx, el) {
    const id = el.dataset.id;
    ctx.setState({ type: id, amount: T[id].unit === 'hours' ? 1 : ctx.state.amount });
  },
  dec(ctx) {
    ctx.setState({ amount: Math.max(1, ctx.state.amount - 1) });
    ctx.announce(derive(ctx.state).amountText);
  },
  inc(ctx) {
    const { max } = derive(ctx.state);
    ctx.setState({ amount: Math.min(max, ctx.state.amount + 1) });
    ctx.announce(derive(ctx.state).amountText);
  },
  merged(ctx) { ctx.setState({ merged: !ctx.state.merged }); },
  submit(ctx) {
    ctx.setState({ phase: 'track', step: 1 }, 'home');
    ctx.announce('Request submitted. Routed to ' + derive(ctx.state).people[1][0] + '.');
  },
  advance(ctx) {
    const approver = derive(ctx.state).people[ctx.state.step][0];
    ctx.setState({ step: ctx.state.step + 1 });
    const d = derive(ctx.state);
    ctx.announce(d.done ? 'Approved by HR. Balance is now ' + fmt(d.after) + ' days.' : approver + ' approved. Routed to ' + d.people[ctx.state.step][0] + '.');
    if (d.done) ctx.setState({}, 'reset');
  },
  reset(ctx) { ctx.setState({ phase: 'form', step: 1 }, 'submit'); }
};

export function mountHR(host) {
  return createDemo(host, {
    state: { group: 'leave', type: 'annual', amount: 3, merged: false, phase: 'form', step: 1 },
    view,
    actions
  });
}

const host = document.querySelector('[data-demo="hr"]');
if (host) mountHR(host);
