// Floating context-aware frosted pill nav (auto-hide on scroll down + dark/light inversion)
const navFloat = document.querySelector('[data-nav-float]');
const darkZones = Array.from(document.querySelectorAll('[data-dark-zone]'));

if (navFloat) {
  let lastY = window.scrollY;
  let ticking = false;

  const updateNav = () => {
    const y = window.scrollY;
    navFloat.classList.toggle('is-hidden', y > lastY && y > 180);
    lastY = y;

    const navMid = 44;
    const overDark = darkZones.some((zone) => {
      const r = zone.getBoundingClientRect();
      return r.top <= navMid && r.bottom >= navMid;
    });
    navFloat.dataset.theme = overDark ? 'dark' : 'light';
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateNav);
  }, { passive: true });
  navFloat.addEventListener('focusin', () => navFloat.classList.remove('is-hidden'));
  updateNav();
}

// Scroll-triggered staggered reveals
const reveals = document.querySelectorAll('[data-reveal]');
if (reveals.length && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('is-in'));
}

// Accessible tablists (hero showcase tabs + deploy CLI tabs + architecture tabs)
document.querySelectorAll('[role="tablist"]').forEach((list) => {
  const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
  const activate = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      activate(next);
      next.focus();
    });
  });
});

// Interactive Hero Inbox Console
const threads = {
  clinic: {
    name: 'Example Clinic',
    status: 'AI answering',
    warn: false,
    inbound: 'Do you have an appointment tomorrow at 10:00?',
    time: '10:02',
    tools: [['check_calendar', '10:00 free'], ['book_slot', 'Saved'], ['guardrails', 'Passed']],
    replyType: 'out',
    reply: 'Yes. Tomorrow at 10:00 is reserved for you at Example Clinic.',
    replyMeta: '10:02 · Sales agent',
    stage: 'Qualified',
    meter: '58%',
    pipeline: 'Appointments',
    next: '24h reminder'
  },
  dental: {
    name: 'Example Dental',
    status: 'AI answering',
    warn: false,
    inbound: 'What does whitening include and what is the price?',
    time: '09:48',
    tools: [['search_knowledge', '2 excerpts'], ['price_guard', 'Catalog match'], ['guardrails', 'Passed']],
    replyType: 'out',
    reply: 'Whitening includes consultation and two in-office sessions from our published catalog.',
    replyMeta: '09:48 · Support agent',
    stage: 'Proposal',
    meter: '76%',
    pipeline: 'Treatments',
    next: 'Send quote'
  },
  studio: {
    name: 'Example Studio',
    status: 'Human active',
    warn: true,
    inbound: 'Can I speak with a person about a custom contract?',
    time: '09:31',
    tools: [['handoff_rule', 'Keyword hit'], ['ai_state', 'Silenced'], ['team_queue', 'Assigned Ana']],
    replyType: 'note',
    reply: 'AI silenced for this thread. Ana took over from the shared browser inbox.',
    replyMeta: '09:31 · Human handoff',
    stage: 'Proposal',
    meter: '76%',
    pipeline: 'Enterprise',
    next: 'Ana replying'
  },
  gym: {
    name: 'Example Gym',
    status: 'Opted out',
    warn: true,
    inbound: 'stop',
    time: 'Yesterday',
    tools: [['opt_out_detect', 'Matched stop'], ['consent', 'Revoked'], ['guardrails', 'Blocked']],
    replyType: 'note',
    reply: 'Outbound AI messages and follow-up flows permanently blocked for this contact.',
    replyMeta: 'Audit log written',
    stage: 'Closed',
    meter: '100%',
    pipeline: 'Retention',
    next: 'Do not send'
  }
};

const leadBtns = Array.from(document.querySelectorAll('[data-thread]'));
const threadTitle = document.getElementById('thread-title');
const threadBadge = document.getElementById('thread-badge');
const threadStatus = document.getElementById('thread-status');
const threadBody = document.getElementById('thread-body');
const dealStage = document.getElementById('deal-stage');
const dealMeter = document.getElementById('deal-meter');
const dealPipeline = document.getElementById('deal-pipeline');
const dealNext = document.getElementById('deal-next');

const renderThread = (key) => {
  const t = threads[key];
  if (!t || !threadBody) return;
  leadBtns.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.thread === key)));
  threadTitle.textContent = t.name;
  threadStatus.textContent = t.status;
  threadBadge.classList.toggle('live-badge--warn', t.warn);

  const inMsg = document.createElement('p');
  inMsg.className = 'bubble bubble--in';
  inMsg.append(t.inbound);
  const inMeta = document.createElement('span');
  inMeta.className = 'bubble__meta';
  inMeta.textContent = t.time;
  inMsg.append(inMeta);

  const strip = document.createElement('div');
  strip.className = 'trace-strip';
  t.tools.forEach(([k, v]) => {
    const cell = document.createElement('div');
    cell.className = 'trace-cell';
    const sp = document.createElement('span');
    sp.textContent = k;
    const b = document.createElement('b');
    b.textContent = v;
    cell.append(sp, b);
    strip.append(cell);
  });

  const outMsg = document.createElement('p');
  outMsg.className = t.replyType === 'out' ? 'bubble bubble--out' : 'bubble bubble--note';
  outMsg.append(t.reply);
  const outMeta = document.createElement('span');
  outMeta.className = 'bubble__meta';
  outMeta.textContent = t.replyMeta;
  outMsg.append(outMeta);

  threadBody.replaceChildren(inMsg, strip, outMsg);
  dealStage.textContent = t.stage;
  dealMeter.style.width = t.meter;
  dealPipeline.textContent = t.pipeline;
  dealNext.textContent = t.next;
};

leadBtns.forEach((btn) => btn.addEventListener('click', () => renderThread(btn.dataset.thread)));

// Interactive Kanban "Simulate AI qualify"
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
    if (moved) {
      bakeryCard.classList.add('k-card--ember');
      bakeryCard.querySelector('small').textContent = 'Qualified by AI';
      colQual.append(bakeryCard);
      countNew.textContent = '2';
      countQual.textContent = '3';
      simBtn.textContent = 'Reset board';
    } else {
      bakeryCard.classList.remove('k-card--ember');
      bakeryCard.querySelector('small').textContent = 'Instagram';
      colNew.append(bakeryCard);
      countNew.textContent = '3';
      countQual.textContent = '2';
      simBtn.textContent = 'Simulate AI qualify';
    }
  });
}

// Workflow 4-stage interactive inspector
const stages = {
  '1': { title: '1. The message lands', svc: 'app + waha', note: 'If a human teammate opened or replied to the thread, the AI stays silent.',
    rows: [['Signature', 'HMAC verified'], ['Deduplication', 'Unique external_id'], ['Opt-out check', 'No stop keyword'], ['Router', 'Published sales agent']] },
  '2': { title: '2. The agent reasons', svc: 'worker + pgvector', note: 'Long threads compact into running summaries to keep prompts fast and low cost.',
    rows: [['Knowledge base', 'search_knowledge excerpts'], ['Lead memory', 'save_lead_note facts'], ['Providers', 'Anthropic, OpenAI, OpenRouter'], ['Budget guard', 'Within AI Usage cap']] },
  '3': { title: '3. Guardrails verify', svc: 'app + redis', note: 'Workers never send directly; every reply passes app safety checks before WAHA sends.',
    rows: [['24-hour window', 'Open'], ['Discount rule', 'Catalog prices only'], ['Booking verify', 'Calendar slot saved'], ['Anti-ban pace', '1.2 s interval, quiet hours']] },
  '4': { title: '4. Deal & follow-up', svc: 'scheduler + postgres', note: 'Every tool call, stage change and reply writes to the five-year audit log.',
    rows: [['Pipeline stage', 'crm_leads updated'], ['Timeline', 'crm_lead_activities saved'], ['Audit log', 'api_audit_log written'], ['Follow-up flow', 'Scheduled if silent']] }
};

const stageBtns = Array.from(document.querySelectorAll('[data-stage-btn]'));
const inspTitle = document.getElementById('insp-title');
const inspSvc = document.getElementById('insp-svc');
const inspRows = document.getElementById('insp-rows');
const inspNote = document.getElementById('insp-note');

stageBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.stageBtn;
    const d = stages[id];
    if (!d || !inspRows) return;
    stageBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    document.querySelectorAll('[data-stage-item]').forEach((item) => {
      item.classList.toggle('is-active', item.dataset.stageItem === id);
    });
    inspTitle.textContent = d.title;
    inspSvc.textContent = d.svc;
    inspNote.textContent = d.note;
    inspRows.replaceChildren(...d.rows.map(([k, v]) => {
      const row = document.createElement('div');
      row.className = 'check-row';
      const span = document.createElement('span');
      span.textContent = k;
      const b = document.createElement('b');
      b.textContent = v;
      row.append(span, b);
      return row;
    }));
  });
});

// Copy CLI commands (hero pill, footer pill, deploy workbench)
document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const targetId = btn.dataset.copy;
    const text = targetId
      ? (document.querySelector(`#${targetId} code`)?.textContent || document.querySelector('.code-box:not([hidden]) code')?.textContent || '').trim()
      : btn.dataset.copyText || '';
    if (!text) return;
    const prev = btn.textContent;
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = 'Copied';
    } catch {
      btn.textContent = 'Failed';
    }
    setTimeout(() => { btn.textContent = prev; }, 2200);
  });
});

// Honest unconnected workspace request form
document.querySelectorAll('form[data-endpoint]').forEach((form) => {
  const input = form.querySelector('input');
  const help = form.querySelector('[aria-live]');
  if (!input || !help) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const ok = input.checkValidity();
    input.toggleAttribute('aria-invalid', !ok);
    if (!ok) {
      input.setAttribute('aria-describedby', help.id);
      help.textContent = 'That address looks incomplete. Write it as name@example.com.';
      input.focus();
      return;
    }
    if (!form.dataset.endpoint) {
      help.textContent = 'Nothing was sent: connect data-endpoint to your onboarding API.';
      return;
    }
    fetch(form.dataset.endpoint, { method: 'POST', body: new FormData(form) })
      .then((r) => { help.textContent = r.ok ? 'Request received for ' + input.value.trim() + '.' : 'That did not go through. Try again in a minute.'; })
      .catch(() => { help.textContent = 'That did not go through. Try again in a minute.'; });
  });
});
