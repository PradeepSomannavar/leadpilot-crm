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

// Scroll-triggered staggered reveals
const revealEls = document.querySelectorAll('[data-reveal]');
if (revealEls.length && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-in'));
}

// Cursor-tracked spotlight sheen on interactive surfaces
document.querySelectorAll('[data-sheen]').forEach((el) => {
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
});

// Interactive Hero Inbox Console
const threads = {
  clinic: {
    name: 'Example Clinic',
    status: 'AI answering',
    dotClass: 'pulse-dot',
    inbound: 'Do you have an appointment tomorrow at 10:00?',
    time: '10:02',
    tools: [['check_calendar', '10:00 free'], ['book_slot', 'Saved'], ['Guardrails', 'Passed']],
    replyType: 'out',
    reply: 'Yes. Tomorrow at 10:00 is booked for you.',
    replyMeta: '10:02, sent by Sales agent',
    stage: 'Qualified',
    meter: '55%',
    pipeline: 'Appointments',
    next: 'Reminder'
  },
  dental: {
    name: 'Example Dental',
    status: 'AI answering',
    dotClass: 'pulse-dot',
    inbound: 'What does whitening include and what is the price?',
    time: '09:48',
    tools: [['search_knowledge', '2 excerpts'], ['price_guard', 'Catalog match'], ['Guardrails', 'Passed']],
    replyType: 'out',
    reply: 'Whitening includes consultation and two in-office sessions from our published catalog.',
    replyMeta: '09:48, sent by Support agent',
    stage: 'Proposal',
    meter: '75%',
    pipeline: 'Treatments',
    next: 'Send quote'
  },
  studio: {
    name: 'Example Studio',
    status: 'Human active',
    dotClass: 'pulse-dot pulse-dot--warn',
    inbound: 'Can I talk to a person about a custom contract?',
    time: '09:31',
    tools: [['handoff_rule', 'Keyword matched'], ['ai_state', 'Silenced'], ['team_queue', 'Assigned to Ana']],
    replyType: 'note',
    reply: 'AI silenced for this thread. Ana joined the conversation from the shared inbox.',
    replyMeta: '09:31, human takeover',
    stage: 'Proposal',
    meter: '75%',
    pipeline: 'Enterprise',
    next: 'Ana replying'
  },
  gym: {
    name: 'Example Gym',
    status: 'Opted out',
    dotClass: 'pulse-dot pulse-dot--warn',
    inbound: 'stop',
    time: 'Yesterday',
    tools: [['opt_out_detect', 'Matched “stop”'], ['consent_flag', 'Revoked'], ['Guardrails', 'Send blocked']],
    replyType: 'note',
    reply: 'Outbound AI messages and follow-up flows permanently blocked for this contact.',
    replyMeta: 'Audit log updated',
    stage: 'Closed',
    meter: '100%',
    pipeline: 'Retention',
    next: 'No contact'
  }
};

const inboxBtns = Array.from(document.querySelectorAll('[data-thread]'));
const threadTitle = document.getElementById('thread-title');
const threadStatusText = document.getElementById('thread-status-text');
const threadStatusDot = document.getElementById('thread-status-dot');
const threadBody = document.getElementById('thread-body');
const dealStage = document.getElementById('deal-stage');
const dealMeter = document.getElementById('deal-meter');
const dealPipeline = document.getElementById('deal-pipeline');
const dealNext = document.getElementById('deal-next');

const renderThread = (key) => {
  const t = threads[key];
  if (!t || !threadBody) return;
  inboxBtns.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.thread === key)));
  threadTitle.textContent = t.name;
  threadStatusText.textContent = t.status;
  if (threadStatusDot) threadStatusDot.className = t.dotClass;

  const inMsg = document.createElement('p');
  inMsg.className = 'msg msg--in';
  inMsg.append(t.inbound);
  const inMeta = document.createElement('span');
  inMeta.className = 'msg__meta';
  inMeta.textContent = t.time;
  inMsg.append(inMeta);

  const dl = document.createElement('dl');
  dl.className = 'tools';
  t.tools.forEach(([k, v]) => {
    const row = document.createElement('div');
    const dt = document.createElement('dt');
    dt.textContent = k;
    const dd = document.createElement('dd');
    dd.textContent = v;
    row.append(dt, dd);
    dl.append(row);
  });

  const outMsg = document.createElement('p');
  outMsg.className = t.replyType === 'out' ? 'msg msg--out' : 'msg msg--note';
  outMsg.append(t.reply);
  const outMeta = document.createElement('span');
  outMeta.className = 'msg__meta';
  outMeta.textContent = t.replyMeta;
  outMsg.append(outMeta);

  threadBody.replaceChildren(inMsg, dl, outMsg);
  dealStage.textContent = t.stage;
  dealMeter.style.width = t.meter;
  dealPipeline.textContent = t.pipeline;
  dealNext.textContent = t.next;
};

inboxBtns.forEach((btn) => {
  btn.addEventListener('click', () => renderThread(btn.dataset.thread));
});

// Interactive Kanban "Simulate AI qualify" button in Bento
const simBtn = document.getElementById('sim-qualify');
const colNew = document.getElementById('col-new');
const colQual = document.getElementById('col-qualified');
const countNew = document.getElementById('count-new');
const countQual = document.getElementById('count-qualified');
const bakeryCard = document.getElementById('card-bakery');

if (simBtn && colNew && colQual && bakeryCard) {
  let moved = false;
  simBtn.addEventListener('click', () => {
    moved = !moved;
    bakeryCard.classList.remove('card--moved');
    void bakeryCard.offsetWidth;
    if (moved) {
      bakeryCard.classList.add('card--ai', 'card--moved');
      bakeryCard.querySelector('small').textContent = 'Qualified by AI';
      colQual.append(bakeryCard);
      countNew.textContent = '2';
      countQual.textContent = '3';
      simBtn.textContent = 'Reset board';
    } else {
      bakeryCard.classList.remove('card--ai');
      bakeryCard.classList.add('card--moved');
      bakeryCard.querySelector('small').textContent = 'Instagram';
      colNew.append(bakeryCard);
      countNew.textContent = '3';
      countQual.textContent = '2';
      simBtn.textContent = 'Simulate AI qualify';
    }
  });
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
