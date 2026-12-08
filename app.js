// Tablists (hero Before/After groove, board deployment switcher, code environment switcher)
document.querySelectorAll('[role="tablist"]').forEach((tablist) => {
  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  const activate = (tab) => {
    tabs.forEach((t) => {
      const selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.tabIndex = selected ? 0 : -1;
      const panelId = t.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (panel) panel.hidden = !selected;
    });
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const next = tabs[(idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      activate(next);
      next.focus();
    });
  });
});

// Pinned workflow stages
const stages = {
  '1': {
    name: '1.0 Ingest and route',
    service: 'app + waha',
    note: 'Workers never send directly; every reply passes app safety checks.',
    rows: [
      ['Webhook', 'HMAC valid'],
      ['Router', 'Sales agent'],
      ['Queue', 'event_log'],
      ['Takeover', 'AI active']
    ]
  },
  '2': {
    name: '2.0 Reason with memory',
    service: 'worker + pgvector',
    note: 'Helper Jev classifies mood, intent, and stage suggestions.',
    rows: [
      ['Knowledge', 'search_knowledge'],
      ['Lead note', 'save_lead_note'],
      ['Providers', 'Anthropic, OpenAI, OpenRouter'],
      ['Budget', 'Within AI Usage cap']
    ]
  },
  '3': {
    name: '3.0 Guardrails before send',
    service: 'app + redis',
    note: 'No confirmation leaves unless the booking tool saved the slot.',
    rows: [
      ['Opt-out', 'Clear'],
      ['Window', '24h open'],
      ['Promises', 'Catalog only'],
      ['Pace', '1.2 s interval']
    ]
  },
  '4': {
    name: '4.0 Pipeline and follow-up',
    service: 'scheduler + postgres',
    note: 'Every tool call, stage change, and message logs to the timeline.',
    rows: [
      ['Deal', 'crm_leads updated'],
      ['Timeline', 'crm_lead_activities'],
      ['Audit', 'api_audit_log'],
      ['Follow-up', 'Scheduled on silence']
    ]
  }
};

const stageButtons = Array.from(document.querySelectorAll('[data-stage-btn]'));
const stageItems = Array.from(document.querySelectorAll('[data-stage-item]'));
const wfName = document.getElementById('wf-stage-name');
const wfService = document.getElementById('wf-stage-service');
const wfRows = document.getElementById('wf-stage-rows');
const wfNote = document.getElementById('wf-stage-note');

const setStage = (id) => {
  const data = stages[id];
  if (!data || !wfName || !wfRows) return;
  stageButtons.forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.stageBtn === id));
  });
  stageItems.forEach((item) => {
    item.classList.toggle('is-active', item.dataset.stageItem === id);
  });
  wfName.textContent = data.name;
  wfService.textContent = data.service;
  wfNote.textContent = data.note;
  wfRows.replaceChildren(
    ...data.rows.map(([label, val]) => {
      const wrap = document.createElement('div');
      wrap.className = 'console-rows__item';
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.className = 'fig';
      dd.textContent = val;
      wrap.append(dt, dd);
      return wrap;
    })
  );
};

stageButtons.forEach((btn) => {
  btn.addEventListener('click', () => setStage(btn.dataset.stageBtn));
});

// Copy code commands
const copyBtn = document.getElementById('copy-cmd');
if (copyBtn) {
  copyBtn.addEventListener('click', async () => {
    const activePanel = document.querySelector('.code-sheet:not([hidden]) code');
    if (!activePanel) return;
    try {
      await navigator.clipboard.writeText(activePanel.textContent.trim());
      copyBtn.textContent = 'Copied';
      setTimeout(() => {
        copyBtn.textContent = 'Copy commands';
      }, 2500);
    } catch {
      copyBtn.textContent = 'Copy failed';
    }
  });
}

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
      help.textContent = 'Nothing was sent: this form is not connected yet.';
      return;
    }
    fetch(form.dataset.endpoint, { method: 'POST', body: new FormData(form) })
      .then((r) => {
        help.textContent = r.ok ? 'Request received for ' + input.value.trim() + '.' : 'That did not go through. Try again in a minute.';
      })
      .catch(() => {
        help.textContent = 'That did not go through. Try again in a minute.';
      });
  });
});
