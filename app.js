// Auto-hiding floating glass nav
const navFloat = document.querySelector('[data-nav-float]');
if (navFloat) {
  let lastY = window.scrollY;
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      navFloat.classList.toggle('is-hidden', y > lastY && y > 180);
      lastY = y;
      ticking = false;
    });
  }, { passive: true });
  navFloat.addEventListener('focusin', () => navFloat.classList.remove('is-hidden'));
}

// Scroll reveals
const reveals = document.querySelectorAll('[data-reveal]');
if (reveals.length && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('is-in'));
}

// Cursor specular sheen
document.querySelectorAll('[data-sheen]').forEach((el) => {
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
});

// Accessible tablists
document.querySelectorAll('[role="tablist"]').forEach((list) => {
  const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
  const activate = (tab) => tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    const panel = document.getElementById(t.getAttribute('aria-controls'));
    if (panel) panel.hidden = !on;
  });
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

// 3-Pane Live WhatsApp + Guardrail Simulator
const threads = {
  verde: {
    name: 'Verde Dermatology',
    sub: '+55 11 99000-0142 · WhatsApp',
    badge: 'AI answering',
    badgeClass: 'pill pill--em',
    inbound: 'Do you have an appointment tomorrow at 10:00?',
    time: '10:02',
    replyType: 'out',
    reply: 'Yes! Tomorrow at 10:00 is reserved for you at Verde Dermatology.',
    booking: { title: 'Consultation · Tomorrow 10:00', meta: 'book_slot #408 · calendar synced' },
    replyMeta: '10:02 · Sales agent',
    traces: [['check_calendar', '10:00 free'], ['book_slot', 'Saved #408'], ['24h_window', 'Open'], ['guardrails', 'Passed']],
    stage: 'Qualified',
    meter: '64%',
    pipeline: 'Appointments',
    next: '24h reminder'
  },
  kova: {
    name: 'Kova Dental',
    sub: '+55 11 99000-0188 · WhatsApp',
    badge: 'AI answering',
    badgeClass: 'pill pill--em',
    inbound: 'What does whitening include and what is the price?',
    time: '09:48',
    replyType: 'out',
    reply: 'Laser whitening includes a full exam and two in-office sessions from our published catalog.',
    booking: null,
    replyMeta: '09:48 · Support agent',
    traces: [['search_knowledge', '2 PDF chunks'], ['price_guard', 'Catalog match'], ['24h_window', 'Open'], ['guardrails', 'Passed']],
    stage: 'Proposal',
    meter: '78%',
    pipeline: 'Treatments',
    next: 'Send quote'
  },
  norte: {
    name: 'Norte Studio',
    sub: '+55 11 99000-0195 · WhatsApp',
    badge: 'Human active',
    badgeClass: 'pill pill--am',
    inbound: 'Can I speak with a person about a custom retainer?',
    time: '09:31',
    replyType: 'handoff',
    reply: 'Router silenced AI immediately and assigned this thread to Ana in the shared inbox.',
    booking: null,
    replyMeta: '09:31 · Human handoff',
    traces: [['handoff_rule', 'Keyword hit'], ['ai_state', 'Silenced'], ['team_queue', 'Assigned Ana'], ['audit_log', 'Written']],
    stage: 'Proposal',
    meter: '78%',
    pipeline: 'Enterprise',
    next: 'Ana replying'
  },
  luma: {
    name: 'Luma Pilates',
    sub: '+55 11 99000-0114 · WhatsApp',
    badge: 'Opted out',
    badgeClass: 'pill pill--ro',
    inbound: 'stop',
    time: 'Yesterday',
    replyType: 'blocked',
    reply: 'Opt-out detected. Outbound AI replies and follow-up flows permanently blocked for this contact.',
    booking: null,
    replyMeta: 'Consent revoked · audit_log',
    traces: [['opt_out_detect', 'Matched stop'], ['consent', 'Revoked'], ['follow_ups', 'Cancelled'], ['guardrails', 'Blocked']],
    stage: 'Closed',
    meter: '100%',
    pipeline: 'Retention',
    next: 'Do not send'
  }
};

const evaluateCustomerText = (text) => {
  const lower = text.toLowerCase();
  if (lower.includes('stop') || lower.includes('unsubscribe')) {
    return {
      inbound: text, time: 'Now', badge: 'Opted out', badgeClass: 'pill pill--ro',
      replyType: 'blocked', reply: 'Opt-out keyword caught. Contact marked do-not-send and all follow-up sequences cancelled.',
      booking: null, replyMeta: 'Now · Opt-out guard',
      traces: [['opt_out_detect', 'Matched'], ['consent_flag', 'Revoked'], ['scheduler', 'Cancelled'], ['audit_log', 'Recorded']],
      stage: 'Closed', meter: '100%', next: 'Do not send'
    };
  }
  if (lower.includes('%') || lower.includes('discount') || lower.includes('off') || lower.includes('free')) {
    return {
      inbound: text, time: 'Now', badge: 'Guardrail block', badgeClass: 'pill pill--ro',
      replyType: 'blocked', reply: 'App guardrail intercepted unauthorized discount request. Escalated to manager approval queue.',
      booking: null, replyMeta: 'Now · Price guardrail',
      traces: [['price_guard', 'Discount blocked'], ['policy_rule', '0% auto limit'], ['handoff', 'Manager queue'], ['audit_log', 'Recorded']],
      stage: 'Review', meter: '66%', next: 'Manager review'
    };
  }
  if (lower.includes('human') || lower.includes('person') || lower.includes('agent')) {
    return {
      inbound: text, time: 'Now', badge: 'Human active', badgeClass: 'pill pill--am',
      replyType: 'handoff', reply: 'Router silenced AI for this thread and opened a live case for your human team.',
      booking: null, replyMeta: 'Now · Handoff router',
      traces: [['handoff_rule', 'Human request'], ['ai_state', 'Silenced'], ['team_queue', 'Case opened'], ['audit_log', 'Recorded']],
      stage: 'Human queue', meter: '74%', next: 'Teammate reply'
    };
  }
  return {
    inbound: text, time: 'Now', badge: 'AI answering', badgeClass: 'pill pill--em',
    replyType: 'out', reply: 'Slot verified on the calendar and booked for you. Your deal has been moved to Qualified.',
    booking: { title: 'Verified Appointment · Tomorrow 11:00', meta: 'book_slot #412 · crm_leads updated' },
    replyMeta: 'Now · Sales agent',
    traces: [['check_calendar', '11:00 free'], ['book_slot', 'Saved #412'], ['guardrails', 'Passed'], ['crm_leads', 'Qualified']],
    stage: 'Booked', meter: '88%', next: '24h reminder'
  };
};

const leadBtns = Array.from(document.querySelectorAll('[data-thread]'));
const threadTitle = document.getElementById('thread-title');
const threadSub = document.getElementById('thread-sub');
const threadBadge = document.getElementById('thread-badge');
const threadBody = document.getElementById('thread-body');
const traceList = document.getElementById('trace-list');
const dealStage = document.getElementById('deal-stage');
const dealMeter = document.getElementById('deal-meter');
const dealPipeline = document.getElementById('deal-pipeline');
const dealNext = document.getElementById('deal-next');

let simTimer = null;
const paintSim = (data, animateTyping = false) => {
  if (!threadBody || !traceList) return;
  if (simTimer) clearTimeout(simTimer);
  if (data.name && threadTitle) threadTitle.textContent = data.name;
  if (data.sub && threadSub) threadSub.textContent = data.sub;

  const inMsg = document.createElement('div');
  inMsg.className = 'msg msg--in';
  inMsg.append(data.inbound);
  const inFoot = document.createElement('div');
  inFoot.className = 'msg__foot';
  inFoot.textContent = data.time;
  inMsg.append(inFoot);

  const renderReply = () => {
    if (threadBadge) {
      const dotClass = data.replyType === 'blocked' ? 'dot dot--err' : data.replyType === 'handoff' ? 'dot dot--warn' : 'dot';
      threadBadge.className = 'status-tag';
      threadBadge.innerHTML = `<span class="${dotClass}" aria-hidden="true"></span>${data.badge}`;
    }
    const outMsg = document.createElement('div');
    outMsg.className = data.replyType === 'out'
      ? 'msg msg--out'
      : data.replyType === 'blocked'
        ? 'msg msg--blocked'
        : 'msg msg--handoff';
    outMsg.append(data.reply);

    if (data.booking) {
      const embed = document.createElement('div');
      embed.className = 'booking-embed';
      embed.innerHTML = `<div><b>${data.booking.title}</b><span>${data.booking.meta}</span></div><span class="pill pill--em">Saved</span>`;
      outMsg.append(embed);
    }

    const outFoot = document.createElement('div');
    outFoot.className = 'msg__foot';
    outFoot.innerHTML = `<span>${data.replyMeta}</span>${data.replyType === 'out' ? '<span class="ticks">✓✓</span>' : ''}`;
    outMsg.append(outFoot);

    threadBody.replaceChildren(inMsg, outMsg);

    traceList.replaceChildren(...data.traces.map(([k, v]) => {
      const row = document.createElement('div');
      row.className = 'trace-row';
      const sp = document.createElement('span');
      sp.textContent = k;
      const b = document.createElement('b');
      b.textContent = v;
      row.append(sp, b);
      return row;
    }));

    if (dealStage) dealStage.textContent = data.stage;
    if (dealMeter) dealMeter.style.width = data.meter;
    if (data.pipeline && dealPipeline) dealPipeline.textContent = data.pipeline;
    if (dealNext) dealNext.textContent = data.next;
  };

  if (animateTyping) {
    if (threadBadge) {
      threadBadge.className = 'status-tag';
      threadBadge.innerHTML = '<span class="dot" aria-hidden="true"></span>Checking guardrails…';
    }
    const typing = document.createElement('div');
    typing.className = 'typing';
    typing.innerHTML = '<i></i><i></i><i></i>';
    threadBody.replaceChildren(inMsg, typing);
    simTimer = setTimeout(renderReply, 520);
  } else {
    renderReply();
  }
};

leadBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    leadBtns.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
    const t = threads[btn.dataset.thread];
    if (t) paintSim(t, false);
  });
});

document.querySelectorAll('[data-sim-prompt]').forEach((btn) => {
  btn.addEventListener('click', () => {
    paintSim(evaluateCustomerText(btn.dataset.simPrompt), true);
  });
});

const composerForm = document.getElementById('sim-composer');
const composerInput = document.getElementById('sim-input');
if (composerForm && composerInput) {
  composerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = composerInput.value.trim();
    if (!val) return;
    paintSim(evaluateCustomerText(val), true);
    composerInput.value = '';
  });
}

// 5-Node Interactive Signal Pipeline
const sigPayloads = {
  '1': { title: 'WAHA WhatsApp Webhook', desc: 'Verifies HMAC signature, deduplicates external_id, and saves contact + message to Postgres.', code: 'POST /api/v1/webhooks/waha\n{ "external_id": "wamid.9482", "from": "+5511990000142", "hmac": "verified" }' },
  '2': { title: 'Router & Human Override', desc: 'Routes by number, intent, or sender. If a teammate replied, the AI stays silent.', code: 'SELECT agent_id FROM ai_routers WHERE channel_session_id = $1;\n-- human_takeover = false -> enqueue event_log' },
  '3': { title: 'Worker + pgvector RAG', desc: 'Loads conversation summary, catalog excerpts, and lead notes; runs Anthropic, OpenAI, or OpenRouter tools.', code: 'tool_call: search_knowledge("whitening price") -> 2 excerpts\ntool_call: book_slot("2026-12-10T10:00:00Z") -> saved #408' },
  '4': { title: 'App Safety Guardrails', desc: 'Intercepts send_message to enforce opt-out flags, 24h window, price rules, and Redis 1.2 s pacing.', code: 'guardrails.verify({ optOut: false, window24h: "open", discountApproved: true, bookingSaved: true }) -> PASS' },
  '5': { title: 'Pipeline & 5-Year Audit Log', desc: 'Advances crm_leads stage, appends timeline activity, and writes append-only api_audit_log.', code: 'UPDATE crm_leads SET stage_id = \'qualified\' WHERE organization_id = fn_user_org_ids();\nINSERT INTO api_audit_log (action, actor) VALUES (\'deal.moved\', \'sales_agent_v4\');' }
};

const sigBtns = Array.from(document.querySelectorAll('[data-sig]'));
const sigTitle = document.getElementById('sig-title');
const sigDesc = document.getElementById('sig-desc');
const sigCode = document.getElementById('sig-code');
sigBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const d = sigPayloads[btn.dataset.sig];
    if (!d || !sigCode) return;
    sigBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    sigTitle.textContent = d.title;
    sigDesc.textContent = d.desc;
    sigCode.textContent = d.code;
  });
});

// Interactive Kanban "Simulate AI qualify"
const simBtn = document.getElementById('sim-qualify');
const colNew = document.getElementById('col-new');
const colQual = document.getElementById('col-qualified');
const countNew = document.getElementById('count-new');
const countQual = document.getElementById('count-qualified');
const atlasCard = document.getElementById('card-atlas');
if (simBtn && colNew && colQual && atlasCard) {
  let moved = false;
  simBtn.addEventListener('click', () => {
    moved = !moved;
    if (moved) {
      atlasCard.classList.add('k-card--em');
      atlasCard.querySelector('small').textContent = 'Qualified by AI';
      colQual.append(atlasCard);
      countNew.textContent = '2';
      countQual.textContent = '3';
      simBtn.textContent = 'Reset board';
    } else {
      atlasCard.classList.remove('k-card--em');
      atlasCard.querySelector('small').textContent = 'Instagram · New';
      colNew.append(atlasCard);
      countNew.textContent = '3';
      countQual.textContent = '2';
      simBtn.textContent = 'Simulate AI qualify';
    }
  });
}

// Interactive Guardrail Switchboard
const guardToggles = Array.from(document.querySelectorAll('[data-guard-toggle]'));
const guardStatus = document.getElementById('guard-live-status');
const guardOut = document.getElementById('guard-live-out');
if (guardToggles.length && guardStatus && guardOut) {
  const syncGuard = () => {
    const active = guardToggles.filter((t) => t.getAttribute('aria-pressed') === 'true').map((t) => t.dataset.guardToggle);
    if (active.includes('discount')) {
      guardStatus.className = 'status-tag';
      guardStatus.innerHTML = '<span class="dot dot--err" aria-hidden="true"></span>Blocked by price guard';
      guardOut.textContent = 'Draft “Sure, 35% off today!” intercepted before WAHA send. Routed to manager approval.';
    } else if (active.includes('booking')) {
      guardStatus.className = 'status-tag';
      guardStatus.innerHTML = '<span class="dot dot--warn" aria-hidden="true"></span>Held for booking verification';
      guardOut.textContent = 'Draft “You’re confirmed!” held until book_slot writes a real calendar row.';
    } else {
      guardStatus.className = 'status-tag';
      guardStatus.innerHTML = '<span class="dot" aria-hidden="true"></span>Pass-through mode';
      guardOut.textContent = 'Enable price or booking guardrails on the left to inspect live interception.';
    }
  };
  guardToggles.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(next));
      syncGuard();
    });
  });
}

// Copy CLI commands
document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const text = (btn.dataset.copyText || document.querySelector('.code-box:not([hidden]) code')?.textContent || '').trim();
    if (!text) return;
    const prev = btn.textContent;
    try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; }
    catch { btn.textContent = 'Failed'; }
    setTimeout(() => { btn.textContent = prev; }, 2200);
  });
});

// ⌘K Command Palette (Linear / Raycast power-UI)
(() => {
  const commands = [
    { label: 'Overview', hint: 'Page', run: () => { window.location.href = './index.html'; } },
    { label: 'Message workflow & guardrails', hint: 'Page', run: () => { window.location.href = './workflow.html'; } },
    { label: 'Docker stack & Postgres RLS', hint: 'Page', run: () => { window.location.href = './architecture.html'; } },
    { label: 'Deploy & local CLI setup', hint: 'Page', run: () => { window.location.href = './deploy.html'; } },
    { label: 'Inspect 5-stage signal pipeline', hint: 'Section', run: () => { window.location.href = './index.html#pipeline'; } },
    {
      label: 'Test discount guardrail in simulator',
      hint: 'Action',
      run: () => {
        const chip = document.querySelector('[data-sim-prompt*="40%"]');
        if (chip) {
          chip.scrollIntoView({ behavior: 'smooth', block: 'center' });
          chip.click();
        } else {
          window.location.href = './index.html#top';
        }
      }
    },
    {
      label: 'Copy VPS install command',
      hint: 'CLI',
      run: () => {
        navigator.clipboard?.writeText('bash hostgator-setup-kit/install.sh');
      }
    },
    {
      label: 'Open GitHub repository',
      hint: 'External',
      run: () => { window.open('https://github.com/PradeepSomannavar/leadpilot', '_blank', 'noopener,noreferrer'); }
    }
  ];

  let backdrop = null;
  let activeIndex = 0;
  let filtered = commands;

  const closeCmd = () => {
    if (!backdrop) return;
    backdrop.remove();
    backdrop = null;
  };

  const renderList = (listEl) => {
    listEl.replaceChildren(...filtered.map((cmd, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cmd-item';
      btn.setAttribute('aria-selected', String(idx === activeIndex));
      const label = document.createElement('span');
      label.textContent = cmd.label;
      const hint = document.createElement('small');
      hint.textContent = cmd.hint;
      btn.append(label, hint);
      btn.addEventListener('mouseenter', () => {
        activeIndex = idx;
        renderList(listEl);
      });
      btn.addEventListener('click', () => {
        closeCmd();
        cmd.run();
      });
      return btn;
    }));
  };

  const openCmd = () => {
    if (backdrop) { closeCmd(); return; }
    activeIndex = 0;
    filtered = commands;

    backdrop = document.createElement('div');
    backdrop.className = 'cmd-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'Command menu');

    backdrop.innerHTML = `
      <div class="cmd-dialog">
        <div class="cmd-input-wrap">
          <input type="text" placeholder="Type a command or jump to page…" aria-label="Filter commands">
          <kbd class="kbd">ESC</kbd>
        </div>
        <div class="cmd-list" role="listbox"></div>
        <div class="cmd-foot">
          <span>LeadPilot Command Menu</span>
          <span>↑↓ navigate · ↵ select</span>
        </div>
      </div>
    `;

    const input = backdrop.querySelector('input');
    const listEl = backdrop.querySelector('.cmd-list');
    renderList(listEl);

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeCmd();
    });

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      filtered = commands.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
      activeIndex = 0;
      renderList(listEl);
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeCmd(); return; }
      if (!filtered.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeIndex = (activeIndex + 1) % filtered.length;
        renderList(listEl);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeIndex = (activeIndex - 1 + filtered.length) % filtered.length;
        renderList(listEl);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const chosen = filtered[activeIndex];
        closeCmd();
        if (chosen) chosen.run();
      }
    });

    document.body.append(backdrop);
    input.focus();
  };

  document.querySelectorAll('[data-cmd-open]').forEach((btn) => {
    btn.addEventListener('click', openCmd);
  });

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCmd();
    } else if (e.key === 'Escape' && backdrop) {
      closeCmd();
    }
  });
})();

// Honest trial form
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
