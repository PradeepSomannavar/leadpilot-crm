// Retracting bar: hides on scroll down, returns on scroll up
const bar = document.querySelector('[data-bar]');
if (bar) {
  let last = window.scrollY, ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      bar.classList.toggle('is-hidden', y > last && y > 200);
      last = y;
      ticking = false;
    });
  }, { passive: true });
  bar.addEventListener('focusin', () => bar.classList.remove('is-hidden'));
}

// Tablists
document.querySelectorAll('[role="tablist"]').forEach((list) => {
  const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
  const activate = (tab) => tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    const p = document.getElementById(t.getAttribute('aria-controls'));
    if (p) p.hidden = !on;
  });
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      activate(next); next.focus();
    });
  });
});

// Stage inspector (index and workflow)
const stages = {
  '1': { title: 'The message lands', svc: 'app and WAHA', note: 'If a teammate has taken the chat, the agent stays silent.',
    rows: [['Signature', 'HMAC verified'], ['Duplicate', 'Dropped by external_id'], ['Opt-out words', 'None found'], ['Router', 'Sales agent']] },
  '2': { title: 'The agent thinks', svc: 'worker', note: 'Long conversations are summarised so prompts stay short and cheap.',
    rows: [['Persona', 'Published version only'], ['Knowledge', 'Excerpts from your documents'], ['Lead memory', 'Preferences saved earlier'], ['Tools', 'Calendar, deals, catalog']] },
  '3': { title: 'The reply is checked', svc: 'app guardrails', note: 'The worker never sends on its own. Every reply comes back through the app.',
    rows: [['Opted out', 'No'], ['24-hour window', 'Open'], ['Discount promised', 'None'], ['Booking claimed', 'Saved by tool']] },
  '4': { title: 'The deal moves', svc: 'database', note: 'Every tool call is in the audit log: who, what and when.',
    rows: [['Stage', 'New to Qualified'], ['Timeline', 'Reply and booking added'], ['Audit log', 'Written'], ['Follow-up', 'Reminder scheduled']] }
};
const stepBtns = Array.from(document.querySelectorAll('[data-step-btn]'));
const insp = { title: document.getElementById('insp-title'), svc: document.getElementById('insp-svc'), rows: document.getElementById('insp-rows'), note: document.getElementById('insp-note') };
const show = (id) => {
  const d = stages[id];
  if (!d || !insp.rows) return;
  stepBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.stepBtn === id)));
  document.querySelectorAll('[data-step]').forEach((s) => s.classList.toggle('is-active', s.dataset.step === id));
  insp.title.textContent = d.title; insp.svc.textContent = d.svc; insp.note.textContent = d.note;
  insp.rows.replaceChildren(...d.rows.map(([k, v]) => {
    const row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = k; dd.textContent = v; row.append(dt, dd); return row;
  }));
};
stepBtns.forEach((b) => b.addEventListener('click', () => show(b.dataset.stepBtn)));

// Copy commands
const copyBtn = document.getElementById('copy-cmd');
if (copyBtn) {
  copyBtn.addEventListener('click', async () => {
    const code = document.querySelector('.code:not([hidden]) code');
    if (!code) return;
    try { await navigator.clipboard.writeText(code.textContent.trim()); copyBtn.textContent = 'Copied'; }
    catch { copyBtn.textContent = 'Copy failed'; }
    setTimeout(() => { copyBtn.textContent = 'Copy commands'; }, 2500);
  });
}

// Form that posts nowhere yet
document.querySelectorAll('form[data-endpoint]').forEach((form) => {
  const input = form.querySelector('input'), help = form.querySelector('[aria-live]');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const ok = input.checkValidity();
    input.toggleAttribute('aria-invalid', !ok);
    if (!ok) { input.setAttribute('aria-describedby', help.id); help.textContent = 'That address looks incomplete. Write it as name@example.com.'; input.focus(); return; }
    if (!form.dataset.endpoint) { help.textContent = 'Nothing was sent: this form is not connected yet.'; return; }
    fetch(form.dataset.endpoint, { method: 'POST', body: new FormData(form) })
      .then((r) => { help.textContent = r.ok ? 'Request received for ' + input.value.trim() + '.' : 'That did not go through. Try again in a minute.'; })
      .catch(() => { help.textContent = 'That did not go through. Try again in a minute.'; });
  });
});
