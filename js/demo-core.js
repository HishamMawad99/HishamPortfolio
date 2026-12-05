// Tiny state + render helper shared by the three demos.
// Each demo keeps its own state in memory only: nothing is stored, nothing is sent.

export const esc = (v) =>
  String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/**
 * Mount a demo into `host`.
 * - view(state) returns the demo's HTML.
 * - actions[name](ctx, el, event) handle [data-action] clicks and [data-input] input/change events.
 * Focus is kept on the element with the same data-key across renders.
 */
export function createDemo(host, { state, view, actions }) {
  let S = { ...state };

  const live = document.createElement('p');
  live.className = 'visually-hidden';
  live.setAttribute('aria-live', 'polite');
  const root = document.createElement('div');
  host.replaceChildren(root, live);

  let pendingFocus = null;

  const ctx = {
    get state() { return S; },
    setState(patch, focusKey) {
      S = { ...S, ...patch };
      if (focusKey) pendingFocus = focusKey;
      render();
    },
    announce(msg) {
      live.textContent = '';
      // Let the clear land first so repeated messages are still read out.
      setTimeout(() => { live.textContent = msg; }, 30);
    }
  };

  function render() {
    const active = document.activeElement;
    // Only manage focus when the user is working inside this demo.
    const hadFocus = !!active && root.contains(active);
    let key = pendingFocus;
    let sel = null;
    if (!key && hadFocus && active.dataset.key) {
      key = active.dataset.key;
      try {
        if (typeof active.selectionStart === 'number') sel = [active.selectionStart, active.selectionEnd];
      } catch (e) { /* not a text field */ }
    }
    pendingFocus = null;

    root.innerHTML = view(S);

    if (!hadFocus || !key) return;
    const el = root.querySelector('[data-key="' + key + '"]') || root.querySelector('[data-key="home"]');
    if (!el) return;
    el.focus({ preventScroll: true });
    if (sel && el.setSelectionRange) {
      try { el.setSelectionRange(sel[0], sel[1]); } catch (e) { /* ignore */ }
    }
  }

  root.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || !root.contains(el)) return;
    const fn = actions[el.dataset.action];
    if (fn) fn(ctx, el, e);
  });

  const onField = (e) => {
    const el = e.target.closest('[data-input]');
    if (!el) return;
    // Text fields update on input; selects and checkboxes on change.
    const isText = el.tagName === 'INPUT' && el.type !== 'checkbox';
    if ((e.type === 'input') !== isText) return;
    const fn = actions[el.dataset.input];
    if (fn) fn(ctx, el, e);
  };
  root.addEventListener('input', onField);
  root.addEventListener('change', onField);

  render();
  return ctx;
}

export const windowBar = (app, screen, role) => `
  <div class="demo-bar">
    <span class="demo-title"><span class="demo-dot"></span><span class="demo-dot"></span><span class="demo-dot"></span><span class="demo-app">${esc(app)}</span> · ${esc(screen)}</span>
    <span class="demo-role">${esc(role)}</span>
  </div>`;
