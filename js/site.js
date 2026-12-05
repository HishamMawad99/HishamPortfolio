// Shared site behaviour: mobile nav, ARIA tabs, reduced-motion-aware anchor scrolling.

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Mobile nav ---------- */
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('site-nav');
if (toggle && nav) {
  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
  window.matchMedia('(min-width: 720px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
}

/* ---------- Smooth scroll to in-page anchors ---------- */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href').slice(1);
  const target = id ? document.getElementById(id) : null;
  if (!target) return;
  e.preventDefault();
  target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
  history.pushState(null, '', '#' + id);
  // Move focus for keyboard and screen reader users without a second jump.
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
});

/* ---------- ARIA tabs ---------- */
// Each tab has aria-controls. Panels unique to one tab are shown/hidden.
// Tabs sharing one panel keep it visible and swap [data-shown-by="<tab id>"] content inside it.
function initTabs(list) {
  const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
  const panelIds = tabs.map((t) => t.getAttribute('aria-controls'));
  const shared = new Set(panelIds).size === 1;

  function select(tab, focus) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (!shared) {
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      }
      document.querySelectorAll('[data-shown-by="' + t.id + '"]').forEach((el) => { el.hidden = !on; });
    });
    if (shared) {
      const panel = document.getElementById(panelIds[0]);
      if (panel) panel.setAttribute('aria-labelledby', tab.id);
    }
    if (focus) tab.focus();
  }

  list.addEventListener('click', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) select(tab, false);
  });

  list.addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    let next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = tabs[(i + 1) % tabs.length];
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = tabs[(i - 1 + tabs.length) % tabs.length];
    else if (e.key === 'Home') next = tabs[0];
    else if (e.key === 'End') next = tabs[tabs.length - 1];
    if (!next) return;
    e.preventDefault();
    select(next, true);
  });

  select(tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0], false);
}

document.querySelectorAll('[role="tablist"]').forEach(initTabs);
