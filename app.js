// Accessible tablists across all pages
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

// Overview page capability switcher
const overviewData = {
  '1': {
    name: '1.0 pgvector knowledge',
    service: 'worker + rag',
    note: 'Long threads compact into running summaries to keep token spend predictable.',
    rows: [
      ['indexer', 'rag-indexer worker'],
      ['embeddings', 'openai or google'],
      ['memory', 'save_lead_note + org rules']
    ]
  },
  '2': {
    name: '2.0 instant human handoff',
    service: 'router + inbox',
    note: 'Handoff triggers on keywords, legal topics, or AI budget limits.',
    rows: [
      ['trigger', 'agent reply or keyword'],
      ['ai state', 'silenced for thread'],
      ['queue', 'routed to team case']
    ]
  },
  '3': {
    name: '3.0 multi-tenant postgres rls',
    service: 'supabase + audit',
    note: 'Append-only api_audit_log retains every change for five years by default.',
    rows: [
      ['isolation', 'fn_user_org_ids()'],
      ['roles', 'viewer, agent, manager, admin'],
      ['privacy', 'lgpd export + anonymization']
    ]
  }
};

// Workflow page 4-stage trace switcher
const workflowData = {
  '1': {
    name: '1.0 ingest and route',
    service: 'app + waha',
    note: 'Only the published ai_agent_versions row ever answers live customers.',
    rows: [
      ['signature', 'hmac verified'],
      ['dedupe', 'unique external_id'],
      ['router', 'by number, intent, or sender'],
      ['human takeover', 'ai silenced when agent replies']
    ]
  },
  '2': {
    name: '2.0 reason with memory',
    service: 'worker + pgvector',
    note: 'Supporting helper Jev classifies mood, intent, and stage suggestions.',
    rows: [
      ['knowledge', 'search_knowledge excerpts'],
      ['lead memory', 'save_lead_note facts'],
      ['providers', 'anthropic, openai, openrouter'],
      ['budget', 'within ai usage cap']
    ]
  },
  '3': {
    name: '3.0 guardrails before send',
    service: 'app + redis',
    note: 'Workers never send directly; every reply passes app safety checks.',
    rows: [
      ['opt-out', 'stop keywords blocked'],
      ['window', 'whatsapp 24h window open'],
      ['promises', 'booking tool must save first'],
      ['pacing', '1.2 s interval via redis']
    ]
  },
  '4': {
    name: '4.0 pipeline and follow-up',
    service: 'scheduler + postgres',
    note: 'Every tool call, stage change, and message logs to the deal timeline.',
    rows: [
      ['deal', 'crm_leads stage updated'],
      ['timeline', 'crm_lead_activities appended'],
      ['audit', 'api_audit_log written'],
      ['follow-up', 'visual flow on silence']
    ]
  }
};

const bindStageSwitcher = (btnAttr, itemAttr, dataset) => {
  const btns = Array.from(document.querySelectorAll(`[${btnAttr}]`));
  const items = Array.from(document.querySelectorAll(`[${itemAttr}]`));
  const nameEl = document.getElementById('wf-stage-name');
  const serviceEl = document.getElementById('wf-stage-service');
  const rowsEl = document.getElementById('wf-stage-rows');
  const noteEl = document.getElementById('wf-stage-note');
  if (!btns.length || !nameEl || !rowsEl) return;

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute(btnAttr);
      const data = dataset[id];
      if (!data) return;
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      items.forEach((it) => it.classList.toggle('is-active', it.getAttribute(itemAttr) === id));
      nameEl.textContent = data.name;
      serviceEl.textContent = data.service;
      noteEl.textContent = data.note;
      rowsEl.replaceChildren(
        ...data.rows.map(([k, v]) => {
          const row = document.createElement('div');
          row.className = 'console-rows__item';
          const dt = document.createElement('dt');
          dt.textContent = k;
          const dd = document.createElement('dd');
          dd.textContent = v;
          row.append(dt, dd);
          return row;
        })
      );
    });
  });
};

bindStageSwitcher('data-stage-btn', 'data-stage-item', overviewData);
bindStageSwitcher('data-wf-btn', 'data-wf-item', workflowData);

// Copy active CLI commands
const copyBtn = document.getElementById('copy-cmd');
if (copyBtn) {
  copyBtn.addEventListener('click', async () => {
    const activeCode = document.querySelector('.code-block:not([hidden]) code');
    if (!activeCode) return;
    try {
      await navigator.clipboard.writeText(activeCode.textContent.trim());
      copyBtn.textContent = 'copied';
      setTimeout(() => {
        copyBtn.textContent = 'copy commands';
      }, 2500);
    } catch {
      copyBtn.textContent = 'copy failed';
    }
  });
}

// Honest unconnected workspace trial form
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
