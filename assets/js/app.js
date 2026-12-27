(function () {
  'use strict';

  const API_URL = 'api.php';

  const STAGES = [
    { id: 'novo', label: 'Novo Lead', badge: 'info' },
    { id: 'conversa', label: 'Em Conversa', badge: 'accent' },
    { id: 'proposta', label: 'Proposta Enviada', badge: 'warn' },
    { id: 'fechado', label: 'Fechado', badge: 'ok' },
    { id: 'perdido', label: 'Perdido', badge: 'muted' }
  ];

  const ICONS = {
    today: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    funnel: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>',
    students: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    finance: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    settings: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    whatsapp: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    plus: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    download: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>'
  };

  const state = {
    loading: true,
    user: null,
    crm: null,
    admins: [],
    view: 'today', // 'today' | 'funnel' | 'students' | 'finance' | 'settings'
    funnelMode: 'kanban', // 'kanban' | 'list'
    leadSearch: '',
    leadStageFilter: 'all',
    studentSearch: '',
    studentFilter: 'all', // 'all' | 'active' | 'expiring' | 'expired' | 'inactive'
    studentSort: 'due',
    leadModal: null, // null or lead draft object
    convertModal: null, // null or { lead, planId, value, startDate, endDate, paymentStatus }
    studentModal: null, // null or student draft object
    renewModal: null, // null or { student, planId, value, date, paymentStatus }
    adminModal: null, // null or admin draft object
    plansDraft: null,
    dragLeadId: null,
    loginPhoneDraft: ''
  };

  const brlFmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const fmtMoney = (n) => brlFmt.format(Number(n) || 0);

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function todayIso() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function addDaysIso(baseIso, days) {
    const [y, m, d] = (baseIso || todayIso()).split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    dt.setDate(dt.getDate() + Math.max(1, Number(days) || 30));
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  function diffDaysFromToday(isoDate) {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
    const [y, m, d] = isoDate.split('-').map(Number);
    const target = new Date(y, m - 1, d);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((target.getTime() - today.getTime()) / 86400000);
  }

  function fmtDateBr(isoDate) {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return '—';
    const [y, m, d] = isoDate.split('-');
    return `${d}/${m}/${y}`;
  }

  function fmtDateTimeBr(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  function normalizePhoneDigits(raw) {
    let d = String(raw ?? '').replace(/\D+/g, '');
    if (d.length >= 12 && d.startsWith('55')) d = d.slice(2);
    return d;
  }

  function formatPhone(raw) {
    const d = normalizePhoneDigits(raw);
    if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return raw || '';
  }

  function maskPhoneInput(el) {
    if (!el) return;
    el.addEventListener('input', () => {
      let d = normalizePhoneDigits(el.value).slice(0, 11);
      if (d.length > 7) el.value = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
      else if (d.length > 2) el.value = `(${d.slice(0, 2)}) ${d.slice(2)}`;
      else el.value = d;
    });
  }

  function buildWaUrl(phone, templateKey, vars = {}) {
    const digits = normalizePhoneDigits(phone);
    if (!digits) return '#';
    const tpl = state.crm?.settings?.templates?.[templateKey] || '';
    let msg = tpl;
    Object.keys(vars).forEach(k => {
      msg = msg.split(`{${k}}`).join(String(vars[k] ?? ''));
    });
    return `https://wa.me/55${digits}?text=${encodeURIComponent(msg)}`;
  }

  function initials(name) {
    const parts = String(name || 'A').trim().split(/\s+/);
    return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || 'A';
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  async function api(action, body = null) {
    const opts = body !== null
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
      : { method: 'GET' };
    const res = await fetch(`${API_URL}?action=${encodeURIComponent(action)}`, opts);
    const data = await res.json();
    if (!res.ok || data.ok === false) {
      const err = new Error(data.error || 'Erro na requisição.');
      err.data = data;
      throw err;
    }
    return data;
  }

  function getPlans() {
    return state.crm?.settings?.plans || [];
  }

  function getPlanById(id) {
    const plans = getPlans();
    return plans.find(p => p.id === id) || plans[0] || { id: 'mensal', name: 'Mensal', days: 30, price: 250 };
  }

  function getStageObj(id) {
    return STAGES.find(s => s.id === id) || STAGES[0];
  }

  function getStudentDueBadge(s) {
    if (s.status !== 'ativo') {
      return { text: s.status === 'pausado' ? 'Pausado' : 'Cancelado', cls: 'muted', diff: 9999 };
    }
    const diff = diffDaysFromToday(s.endDate);
    if (diff === null) return { text: 'Sem data', cls: 'muted', diff: 9999 };
    if (diff < 0) return { text: `Vencido há ${Math.abs(diff)}d`, cls: 'danger', diff };
    if (diff === 0) return { text: 'Vence hoje', cls: 'warn', diff };
    if (diff <= 7) return { text: `Vence em ${diff}d`, cls: 'warn', diff };
    return { text: `Em dia (${diff}d)`, cls: 'ok', diff };
  }

  function computeMrr() {
    const students = (state.crm?.students || []).filter(s => s.status === 'ativo');
    let sum = 0;
    students.forEach(s => {
      const plan = getPlanById(s.planId);
      const months = Math.max(1, (Number(plan.days) || 30) / 30);
      sum += (Number(s.value) || 0) / months;
    });
    return sum;
  }

  function downloadCsv(filename, rows) {
    const sanitizeCell = (v) => {
      let s = String(v ?? '').replace(/\r?\n/g, ' ');
      if (/^[=+\-@]/.test(s)) s = "'" + s;
      return '"' + s.replace(/"/g, '""') + '"';
    };
    const csv = '\uFEFF' + rows.map(r => r.map(sanitizeCell).join(';')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // --- Login View ---
  function renderLogin(errorMsg = '') {
    return `
      <div class="login-page">
        <img src="assets/img/icone-ares-branco.png" alt="" class="login-watermark" aria-hidden="true">
        <div class="login-card">
          <img src="assets/img/logo-ares-branca.png" alt="Ares Consultoria Fitness" class="login-logo">
          <div class="login-eyebrow">Acesso Restrito · Equipe Ares</div>
          <h1 class="login-title">CRM Ares Team</h1>
          <p class="login-sub">Entre com seu número de WhatsApp e a mesma senha da Área de Membros.</p>

          ${errorMsg ? `<div class="form-error" role="alert">${esc(errorMsg)}</div>` : ''}

          <form id="loginForm">
            <div class="form-group">
              <label for="loginPhone">WhatsApp (com DDD)</label>
              <input class="form-input" id="loginPhone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="(66) 99999-9999" value="${esc(state.loginPhoneDraft)}">
            </div>
            <div class="form-group">
              <label for="loginPass">Senha</label>
              <input class="form-input" id="loginPass" type="password" autocomplete="current-password" required placeholder="Sua senha">
            </div>
            <button type="submit" class="btn-primary full" id="loginBtn">Entrar no CRM</button>
          </form>
        </div>
      </div>
    `;
  }

  // --- Navigation Chrome ---
  function renderSidebar() {
    const alertsCount = getAlertsCount();
    const items = [
      { id: 'today', label: 'Hoje', icon: ICONS.today, badge: alertsCount > 0 ? String(alertsCount) : '' },
      { id: 'funnel', label: 'Funil (Leads)', icon: ICONS.funnel, badge: String((state.crm?.leads || []).filter(l => !['fechado', 'perdido'].includes(l.stage)).length) },
      { id: 'students', label: 'Alunos', icon: ICONS.students, badge: String((state.crm?.students || []).filter(s => s.status === 'ativo').length) },
      { id: 'finance', label: 'Financeiro', icon: ICONS.finance, badge: '' },
      { id: 'settings', label: 'Configurações', icon: ICONS.settings, badge: '' }
    ];

    return `
      <aside class="sidebar" aria-label="Menu do CRM">
        <div class="side-head">
          <img src="assets/img/logo-ares-branca.png" alt="Ares" class="side-logo-full">
          <span class="crm-pill">CRM</span>
        </div>

        <nav class="side-nav">
          ${items.map(it => `
            <button type="button" class="nav-item ${state.view === it.id ? 'active' : ''}" data-nav="${it.id}">
              ${it.icon}<span>${it.label}</span>
              ${it.badge ? `<span class="nav-count ${it.id === 'today' && alertsCount > 0 ? 'warn' : ''}">${it.badge}</span>` : ''}
            </button>
          `).join('')}
        </nav>

        <div class="side-foot">
          <div class="avatar">${esc(initials(state.user.name))}</div>
          <div class="user-meta">
            <div class="user-name">${esc(state.user.name)}</div>
            <div class="user-role">Administrador</div>
          </div>
          <button type="button" class="logout-btn" id="logoutBtn">Sair</button>
        </div>
      </aside>
    `;
  }

  function renderMobileChrome() {
    const tabs = [
      { id: 'today', label: 'Hoje', icon: ICONS.today },
      { id: 'funnel', label: 'Funil', icon: ICONS.funnel },
      { id: 'students', label: 'Alunos', icon: ICONS.students },
      { id: 'finance', label: 'Financeiro', icon: ICONS.finance },
      { id: 'settings', label: 'Config.', icon: ICONS.settings }
    ];
    return `
      <header class="mobile-header">
        <div class="mobile-header-left">
          <img src="assets/img/logo-ares-branca.png" alt="Ares">
          <span class="crm-pill">CRM</span>
        </div>
        <button type="button" class="logout-btn" id="mobLogoutBtn">Sair</button>
      </header>
      <nav class="mobile-nav" aria-label="Navegação móvel">
        ${tabs.map(t => `
          <button type="button" class="mob-tab ${state.view === t.id ? 'active' : ''}" data-nav="${t.id}">
            ${t.icon}<span>${t.label}</span>
          </button>
        `).join('')}
      </nav>
    `;
  }

  function getRenewalAlerts() {
    return (state.crm?.students || [])
      .filter(s => s.status === 'ativo')
      .map(s => ({ student: s, info: getStudentDueBadge(s) }))
      .filter(x => x.info.diff <= 7)
      .sort((a, b) => a.info.diff - b.info.diff);
  }

  function getFollowupAlerts() {
    const today = todayIso();
    return (state.crm?.leads || [])
      .filter(l => !['fechado', 'perdido'].includes(l.stage) && l.nextFollowUp && l.nextFollowUp <= today)
      .sort((a, b) => a.nextFollowUp.localeCompare(b.nextFollowUp));
  }

  function getAlertsCount() {
    return getRenewalAlerts().length + getFollowupAlerts().length;
  }

  // --- Today / Dashboard View ---
  function renderTodayView() {
    const leads = state.crm?.leads || [];
    const students = state.crm?.students || [];
    const activeStudents = students.filter(s => s.status === 'ativo');
    const openLeads = leads.filter(l => !['fechado', 'perdido'].includes(l.stage));
    const closedCount = leads.filter(l => l.stage === 'fechado').length;
    const lostCount = leads.filter(l => l.stage === 'perdido').length;
    const convRate = (closedCount + lostCount) > 0 ? Math.round((closedCount / (closedCount + lostCount)) * 100) : 0;

    const mrr = computeMrr();
    const openPipelineVal = openLeads.reduce((acc, l) => acc + (Number(l.value) || 0), 0);
    const renewals = getRenewalAlerts();
    const followups = getFollowupAlerts();
    const today = todayIso();

    return `
      <div class="page-wrap">
        <div class="page-head">
          <div>
            <div class="eyebrow">Resumo Diário</div>
            <h1 class="page-h1">Olá, ${esc(state.user.name.split(' ')[0])}</h1>
            <p class="page-sub">Acompanhe vencimentos próximos, follow-ups de hoje e números da consultoria.</p>
          </div>
          <div class="head-actions">
            <button type="button" class="btn-secondary" id="newStudentQuickBtn">${ICONS.plus}<span>Novo Aluno</span></button>
            <button type="button" class="btn-primary" id="newLeadQuickBtn">${ICONS.plus}<span>Novo Lead</span></button>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card highlight">
            <div class="kpi-label">Alunos Ativos</div>
            <div class="kpi-val">${activeStudents.length}</div>
            <div class="kpi-sub">${renewals.length} para renovar nos próximos 7d</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">MRR Estimado</div>
            <div class="kpi-val">${esc(fmtMoney(mrr))}</div>
            <div class="kpi-sub">Receita mensal recorrente</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Em Negociação</div>
            <div class="kpi-val">${openLeads.length}</div>
            <div class="kpi-sub">${esc(fmtMoney(openPipelineVal))} no funil</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Taxa de Conversão</div>
            <div class="kpi-val">${convRate}%</div>
            <div class="kpi-sub">${closedCount} fechados · ${lostCount} perdidos</div>
          </div>
        </div>

        <div class="funnel-strip">
          ${STAGES.map(st => {
            const list = leads.filter(l => l.stage === st.id);
            const sum = list.reduce((a, b) => a + (Number(b.value) || 0), 0);
            return `
              <button type="button" class="funnel-step" data-jump-stage="${st.id}">
                <div class="funnel-step-lbl">${esc(st.label)}</div>
                <div class="funnel-step-num">${list.length}</div>
                <div class="funnel-step-val">${esc(fmtMoney(sum))}</div>
              </button>
            `;
          }).join('')}
        </div>

        <div class="two-col">
          <section class="panel">
            <div class="panel-head">
              <h2 class="panel-title">Renovações & Vencimentos</h2>
              <span class="badge ${renewals.length ? 'warn' : 'ok'}">${renewals.length} alerta(s)</span>
            </div>
            ${!renewals.length ? `
              <div class="empty-box">Nenhum plano vencido ou vencendo nos próximos 7 dias.</div>
            ` : `
              <div class="alert-list">
                ${renewals.map(({ student: s, info }) => `
                  <div class="alert-item">
                    <div class="alert-main">
                      <div class="alert-name">${esc(s.name)}</div>
                      <div class="alert-meta">
                        <span class="badge ${info.cls}">${esc(info.text)}</span>
                        <span>${esc(s.planName)} · Vence ${esc(fmtDateBr(s.endDate))}</span>
                      </div>
                    </div>
                    <div class="alert-actions">
                      <a class="btn-whatsapp" href="${esc(buildWaUrl(s.phone, 'renewalReminder', { nome: s.name.split(' ')[0], plano: s.planName, vencimento: fmtDateBr(s.endDate) }))}" target="_blank" rel="noopener">
                        ${ICONS.whatsapp}<span>WhatsApp</span>
                      </a>
                      <button type="button" class="btn-primary sm" data-open-renew="${esc(s.id)}">Renovar</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            `}
          </section>

          <section class="panel">
            <div class="panel-head">
              <h2 class="panel-title">Follow-ups de Leads</h2>
              <span class="badge ${followups.length ? 'warn' : 'ok'}">${followups.length} pendente(s)</span>
            </div>
            ${!followups.length ? `
              <div class="empty-box">Nenhum follow-up agendado para hoje ou em atraso.</div>
            ` : `
              <div class="alert-list">
                ${followups.map(l => {
                  const st = getStageObj(l.stage);
                  const overdue = l.nextFollowUp < today;
                  return `
                    <div class="alert-item">
                      <div class="alert-main">
                        <div class="alert-name">${esc(l.name)}</div>
                        <div class="alert-meta">
                          <span class="badge ${overdue ? 'danger' : 'warn'}">${overdue ? 'Atrasado · ' + fmtDateBr(l.nextFollowUp) : 'Hoje'}</span>
                          <span class="badge ${st.badge}">${esc(st.label)}</span>
                          <span>${esc(fmtMoney(l.value))}</span>
                        </div>
                      </div>
                      <div class="alert-actions">
                        <a class="btn-whatsapp" href="${esc(buildWaUrl(l.phone, 'leadFollowup', { nome: l.name.split(' ')[0] }))}" target="_blank" rel="noopener">
                          ${ICONS.whatsapp}<span>Chamar</span>
                        </a>
                        <button type="button" class="btn-secondary sm" data-edit-lead="${esc(l.id)}">Abrir ficha</button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            `}
          </section>
        </div>
      </div>
    `;
  }

  // --- Funnel (Leads) View ---
  function getFilteredLeads() {
    const q = state.leadSearch.trim().toLowerCase();
    return (state.crm?.leads || []).filter(l => {
      if (state.funnelMode === 'list' && state.leadStageFilter !== 'all' && l.stage !== state.leadStageFilter) {
        return false;
      }
      if (!q) return true;
      return (l.name || '').toLowerCase().includes(q)
        || (l.phone || '').includes(q.replace(/\D+/g, '') || q)
        || (l.source || '').toLowerCase().includes(q)
        || (l.goal || '').toLowerCase().includes(q);
    });
  }

  function renderFunnelContent() {
    const leads = getFilteredLeads();
    const today = todayIso();
    if (state.funnelMode === 'kanban') {
      return `
        <div class="kanban-wrap">
          ${STAGES.map(st => {
            const colLeads = leads.filter(l => l.stage === st.id);
            const colSum = colLeads.reduce((a, b) => a + (Number(b.value) || 0), 0);
            return `
              <div class="kanban-col" data-drop-stage="${st.id}">
                <div class="kanban-col-head">
                  <div>
                    <div class="kanban-col-title">${esc(st.label)}</div>
                    <div class="kanban-col-sub">${esc(fmtMoney(colSum))}</div>
                  </div>
                  <span class="badge ${st.badge}">${colLeads.length}</span>
                </div>
                <div class="kanban-list">
                  ${!colLeads.length ? `<div class="empty-box" style="padding:14px 8px;font-size:0.8rem;">Sem leads</div>` : colLeads.map(l => {
                    const plan = getPlanById(l.planId);
                    const followBadge = l.nextFollowUp && !['fechado', 'perdido'].includes(l.stage)
                      ? (l.nextFollowUp <= today
                        ? `<span class="badge ${l.nextFollowUp < today ? 'danger' : 'warn'}">${l.nextFollowUp < today ? 'Atrasado' : 'Hoje'}</span>`
                        : `<span class="badge muted">${fmtDateBr(l.nextFollowUp)}</span>`)
                      : '';
                    return `
                      <div class="lead-card" draggable="true" data-drag-lead="${esc(l.id)}" data-edit-lead="${esc(l.id)}">
                        <div class="lead-card-name">${esc(l.name)}</div>
                        <div class="lead-card-meta">${esc(formatPhone(l.phone))} · ${esc(l.source || 'WhatsApp')}</div>
                        <div class="lead-card-foot">
                          <span class="lead-card-val">${esc(plan.name)} · ${esc(fmtMoney(l.value))}</span>
                          ${followBadge}
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }
    return `
      <div class="table-panel">
        ${!leads.length ? `<div class="empty-box" style="margin-top:12px;">Nenhum lead encontrado.</div>` : `
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>Lead</th>
                <th>WhatsApp</th>
                <th>Origem</th>
                <th>Etapa</th>
                <th>Plano / Valor</th>
                <th>Follow-up</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              ${leads.map(l => {
                const st = getStageObj(l.stage);
                const plan = getPlanById(l.planId);
                return `
                  <tr>
                    <td data-label="Lead"><strong>${esc(l.name)}</strong></td>
                    <td data-label="WhatsApp">${esc(formatPhone(l.phone))}</td>
                    <td data-label="Origem">${esc(l.source || '—')}</td>
                    <td data-label="Etapa"><span class="badge ${st.badge}">${esc(st.label)}</span></td>
                    <td data-label="Plano"><span>${esc(plan.name)} · <strong>${esc(fmtMoney(l.value))}</strong></span></td>
                    <td data-label="Follow-up">${esc(fmtDateBr(l.nextFollowUp))}</td>
                    <td data-label="Ações">
                      <div class="row-actions">
                        <a class="btn-whatsapp" href="${esc(buildWaUrl(l.phone, 'leadFollowup', { nome: l.name.split(' ')[0] }))}" target="_blank" rel="noopener">${ICONS.whatsapp}<span>Zap</span></a>
                        <button type="button" class="btn-secondary sm" data-edit-lead="${esc(l.id)}">Editar</button>
                        ${l.stage !== 'fechado' ? `<button type="button" class="btn-primary sm" data-open-convert="${esc(l.id)}">Converter</button>` : ''}
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        `}
      </div>
    `;
  }

  function renderFunnelView() {
    return `
      <div class="page-wrap">
        <div class="page-head">
          <div>
            <div class="eyebrow">Comercial</div>
            <h1 class="page-h1">Funil de Vendas (Leads)</h1>
            <p class="page-sub">Arraste os cards entre colunas no computador ou clique para editar, chamar no WhatsApp e converter em aluno.</p>
          </div>
          <div class="head-actions">
            <button type="button" class="btn-secondary" id="exportLeadsBtn">${ICONS.download}<span>Exportar CSV</span></button>
            <button type="button" class="btn-primary" id="newLeadBtn">${ICONS.plus}<span>Novo Lead</span></button>
          </div>
        </div>

        <div class="toolbar">
          <div class="search-box">
            <input type="search" class="form-input" id="leadSearchInput" placeholder="Buscar por nome, WhatsApp, origem ou objetivo..." value="${esc(state.leadSearch)}">
          </div>

          <div class="view-toggle" role="tablist">
            <button type="button" class="${state.funnelMode === 'kanban' ? 'active' : ''}" data-funnel-mode="kanban">Kanban</button>
            <button type="button" class="${state.funnelMode === 'list' ? 'active' : ''}" data-funnel-mode="list">Lista</button>
          </div>
        </div>

        ${state.funnelMode === 'list' ? `
          <div class="filter-pills" style="margin-bottom:14px;">
            <button type="button" class="filter-pill ${state.leadStageFilter === 'all' ? 'active' : ''}" data-stage-filter="all">Todos</button>
            ${STAGES.map(st => `
              <button type="button" class="filter-pill ${state.leadStageFilter === st.id ? 'active' : ''}" data-stage-filter="${st.id}">${esc(st.label)}</button>
            `).join('')}
          </div>
        ` : ''}

        <div id="funnelResults">${renderFunnelContent()}</div>
      </div>
    `;
  }

  // --- Students (Active & Renewals) View ---
  function renderStudentsTableBody() {
    const all = state.crm?.students || [];
    const withDue = all.map(s => ({ s, info: getStudentDueBadge(s) }));
    const q = state.studentSearch.trim().toLowerCase();
    const qDigits = q.replace(/\D+/g, '');

    let filtered = withDue.filter(({ s, info }) => {
      if (state.studentFilter === 'active' && s.status !== 'ativo') return false;
      if (state.studentFilter === 'expiring' && !(s.status === 'ativo' && info.diff >= 0 && info.diff <= 7)) return false;
      if (state.studentFilter === 'expired' && !(s.status === 'ativo' && info.diff < 0)) return false;
      if (state.studentFilter === 'inactive' && s.status === 'ativo') return false;
      if (!q) return true;
      return (s.name || '').toLowerCase().includes(q)
        || (qDigits && (s.phone || '').includes(qDigits))
        || (s.planName || '').toLowerCase().includes(q);
    });

    filtered.sort((a, b) => {
      if (state.studentSort === 'az') return (a.s.name || '').localeCompare(b.s.name || '', 'pt-BR');
      if (state.studentSort === 'recent') return (b.s.createdAt || '').localeCompare(a.s.createdAt || '');
      if (state.studentSort === 'value') return (Number(b.s.value) || 0) - (Number(a.s.value) || 0);
      return a.info.diff - b.info.diff;
    });

    if (!filtered.length) {
      return `<div class="empty-box" style="margin-top:12px;">Nenhum aluno encontrado neste filtro.</div>`;
    }
    return `
      <table class="data-table responsive">
        <thead>
          <tr>
            <th>Aluno</th>
            <th>WhatsApp</th>
            <th>Plano / Valor</th>
            <th>Vencimento</th>
            <th>Pagamento</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.map(({ s, info }) => `
            <tr>
              <td data-label="Aluno">
                <div style="text-align:right;">
                  <strong>${esc(s.name)}</strong>
                  ${s.goal ? `<div style="font-size:0.78rem;color:var(--muted-light);">${esc(s.goal)}</div>` : ''}
                </div>
              </td>
              <td data-label="WhatsApp">${esc(formatPhone(s.phone))}</td>
              <td data-label="Plano"><span>${esc(s.planName)} · <strong>${esc(fmtMoney(s.value))}</strong></span></td>
              <td data-label="Vencimento">
                <div style="text-align:right;">
                  <div>${esc(fmtDateBr(s.endDate))}</div>
                  <span class="badge ${info.cls}">${esc(info.text)}</span>
                </div>
              </td>
              <td data-label="Pagamento">
                <span class="badge ${s.paymentStatus === 'pending' ? 'warn' : 'ok'}">${s.paymentStatus === 'pending' ? 'Pendente' : 'Pago'}</span>
              </td>
              <td data-label="Ações">
                <div class="row-actions">
                  <a class="btn-whatsapp" href="${esc(buildWaUrl(s.phone, 'renewalReminder', { nome: s.name.split(' ')[0], plano: s.planName, vencimento: fmtDateBr(s.endDate) }))}" target="_blank" rel="noopener">${ICONS.whatsapp}<span>Zap</span></a>
                  <button type="button" class="btn-primary sm" data-open-renew="${esc(s.id)}">Renovar</button>
                  <button type="button" class="btn-secondary sm" data-edit-student="${esc(s.id)}">Editar</button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }

  function renderStudentsView() {
    const all = state.crm?.students || [];
    const withDue = all.map(s => ({ s, info: getStudentDueBadge(s) }));

    const counts = {
      all: withDue.length,
      active: withDue.filter(x => x.s.status === 'ativo').length,
      expiring: withDue.filter(x => x.s.status === 'ativo' && x.info.diff >= 0 && x.info.diff <= 7).length,
      expired: withDue.filter(x => x.s.status === 'ativo' && x.info.diff < 0).length,
      inactive: withDue.filter(x => x.s.status !== 'ativo').length
    };

    return `
      <div class="page-wrap">
        <div class="page-head">
          <div>
            <div class="eyebrow">Acompanhamento</div>
            <h1 class="page-h1">Alunos Ativos & Renovações</h1>
            <p class="page-sub">Controle vencimentos, status de pagamento e renove planos em 1 clique.</p>
          </div>
          <div class="head-actions">
            <button type="button" class="btn-secondary" id="exportStudentsBtn">${ICONS.download}<span>Exportar CSV</span></button>
            <button type="button" class="btn-primary" id="newStudentBtn">${ICONS.plus}<span>Novo Aluno</span></button>
          </div>
        </div>

        <div class="toolbar">
          <div class="search-box">
            <input type="search" class="form-input" id="studentSearchInput" placeholder="Buscar aluno por nome, WhatsApp ou plano..." value="${esc(state.studentSearch)}">
          </div>
          <select class="form-select" id="studentSortSelect" style="width:auto;min-width:190px;">
            <option value="due" ${state.studentSort === 'due' ? 'selected' : ''}>Vencimento mais próximo</option>
            <option value="az" ${state.studentSort === 'az' ? 'selected' : ''}>Nome (A → Z)</option>
            <option value="recent" ${state.studentSort === 'recent' ? 'selected' : ''}>Mais recentes</option>
            <option value="value" ${state.studentSort === 'value' ? 'selected' : ''}>Maior valor</option>
          </select>
        </div>

        <div class="filter-pills" style="margin-bottom:16px;">
          <button type="button" class="filter-pill ${state.studentFilter === 'all' ? 'active' : ''}" data-stu-filter="all">Todos (${counts.all})</button>
          <button type="button" class="filter-pill ${state.studentFilter === 'active' ? 'active' : ''}" data-stu-filter="active">Ativos (${counts.active})</button>
          <button type="button" class="filter-pill ${state.studentFilter === 'expiring' ? 'active' : ''}" data-stu-filter="expiring">Vencendo ≤7d (${counts.expiring})</button>
          <button type="button" class="filter-pill ${state.studentFilter === 'expired' ? 'active' : ''}" data-stu-filter="expired">Vencidos (${counts.expired})</button>
          <button type="button" class="filter-pill ${state.studentFilter === 'inactive' ? 'active' : ''}" data-stu-filter="inactive">Pausados/Cancel. (${counts.inactive})</button>
        </div>

        <div class="table-panel" id="studentsTableWrap">
          ${renderStudentsTableBody()}
        </div>
      </div>
    `;
  }

  // --- Finance View ---
  function renderFinanceView() {
    const students = state.crm?.students || [];
    const activeStudents = students.filter(s => s.status === 'ativo');
    const payments = state.crm?.payments || [];
    const curMonth = todayIso().slice(0, 7);

    const paidThisMonth = payments
      .filter(p => (p.date || '').startsWith(curMonth) && p.status !== 'pending')
      .reduce((a, b) => a + (Number(b.value) || 0), 0);

    const mrr = computeMrr();
    const ticket = activeStudents.length > 0
      ? activeStudents.reduce((a, b) => a + (Number(b.value) || 0), 0) / activeStudents.length
      : 0;

    const pendingStudents = activeStudents.filter(s => s.paymentStatus === 'pending');
    const pendingVal = pendingStudents.reduce((a, b) => a + (Number(b.value) || 0), 0);

    const plans = getPlans();
    const maxPlanCount = Math.max(1, ...plans.map(p => activeStudents.filter(s => s.planId === p.id).length));

    return `
      <div class="page-wrap">
        <div class="page-head">
          <div>
            <div class="eyebrow">Resultados</div>
            <h1 class="page-h1">Financeiro da Consultoria</h1>
            <p class="page-sub">Acompanhe faturamento do mês, receita mensal estimada (MRR) e pendências.</p>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card highlight">
            <div class="kpi-label">Recebido neste mês</div>
            <div class="kpi-val">${esc(fmtMoney(paidThisMonth))}</div>
            <div class="kpi-sub">Mês ${esc(curMonth.split('-').reverse().join('/'))}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">MRR Estimado</div>
            <div class="kpi-val">${esc(fmtMoney(mrr))}</div>
            <div class="kpi-sub">Base de ${activeStudents.length} ativo(s)</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Ticket Médio</div>
            <div class="kpi-val">${esc(fmtMoney(ticket))}</div>
            <div class="kpi-sub">Por contrato ativo</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Pagamentos Pendentes</div>
            <div class="kpi-val">${esc(fmtMoney(pendingVal))}</div>
            <div class="kpi-sub">${pendingStudents.length} aluno(s) pendente(s)</div>
          </div>
        </div>

        <div class="two-col">
          <section class="panel">
            <div class="panel-head">
              <h2 class="panel-title">Distribuição por Plano</h2>
            </div>
            ${plans.map(p => {
              const list = activeStudents.filter(s => s.planId === p.id);
              const totalVal = list.reduce((a, b) => a + (Number(b.value) || 0), 0);
              const pct = Math.round((list.length / maxPlanCount) * 100);
              return `
                <div class="bar-row">
                  <div class="bar-top">
                    <span><strong>${esc(p.name)}</strong> (${list.length} ativo${list.length === 1 ? '' : 's'})</span>
                    <span>${esc(fmtMoney(totalVal))}</span>
                  </div>
                  <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
                </div>
              `;
            }).join('')}
          </section>

          <section class="panel">
            <div class="panel-head">
              <h2 class="panel-title">Últimos Lançamentos</h2>
              <span class="badge muted">${payments.length} registro(s)</span>
            </div>
            ${!payments.length ? `<div class="empty-box">Nenhum pagamento ou renovação registrado ainda.</div>` : `
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Data</th>
                    <th>Aluno</th>
                    <th>Tipo</th>
                    <th>Valor</th>
                  </tr>
                </thead>
                <tbody>
                  ${payments.slice(0, 15).map(p => `
                    <tr>
                      <td>${esc(fmtDateBr(p.date))}</td>
                      <td>
                        <strong>${esc(p.studentName)}</strong>
                        <div style="font-size:0.76rem;color:var(--muted-light);">${esc(p.planName)}</div>
                      </td>
                      <td>
                        <span class="badge ${p.status === 'pending' ? 'warn' : (p.type === 'renovacao' ? 'info' : 'ok')}">
                          ${p.status === 'pending' ? 'Pendente' : (p.type === 'renovacao' ? 'Renovação' : 'Novo')}
                        </span>
                      </td>
                      <td><strong>${esc(fmtMoney(p.value))}</strong></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            `}
          </section>
        </div>
      </div>
    `;
  }

  // --- Settings View ---
  function renderSettingsView() {
    const plans = state.plansDraft || JSON.parse(JSON.stringify(getPlans()));
    const tpl = state.crm?.settings?.templates || {};

    return `
      <div class="page-wrap">
        <div class="page-head">
          <div>
            <div class="eyebrow">Personalização</div>
            <h1 class="page-h1">Configurações do CRM</h1>
            <p class="page-sub">Edite seus planos, mensagens automáticas de WhatsApp e acessos da equipe.</p>
          </div>
        </div>

        <div class="settings-stack">
          <form class="panel" id="settingsForm">
            <div class="panel-head">
              <h2 class="panel-title">Planos da Consultoria</h2>
              <button type="button" class="btn-secondary sm" id="addPlanRowBtn">${ICONS.plus}<span>Adicionar Plano</span></button>
            </div>
            <div style="display:grid;grid-template-columns:1fr 90px 110px auto;gap:8px;margin-bottom:6px;font-size:0.75rem;color:var(--muted-light);font-weight:700;">
              <span>NOME DO PLANO</span><span>DIAS</span><span>VALOR (R$)</span><span></span>
            </div>
            ${plans.map((p, idx) => `
              <div class="plan-edit-row">
                <input class="form-input" data-plan-idx="${idx}" data-plan-field="name" value="${esc(p.name)}" required placeholder="Ex: Mensal">
                <input class="form-input" data-plan-idx="${idx}" data-plan-field="days" type="number" min="1" value="${esc(p.days)}" required>
                <input class="form-input" data-plan-idx="${idx}" data-plan-field="price" type="number" min="0" step="0.01" value="${esc(p.price)}" required>
                <button type="button" class="btn-danger" data-del-plan="${idx}" ${plans.length <= 1 ? 'disabled' : ''}>Remover</button>
              </div>
            `).join('')}

            <div class="panel-head" style="margin-top:22px;">
              <h2 class="panel-title">Mensagens Prontas de WhatsApp</h2>
            </div>
            <p style="font-size:0.84rem;color:var(--muted-light);margin:-6px 0 14px;">
              Variáveis disponíveis: <code>{nome}</code>, <code>{plano}</code> e <code>{vencimento}</code>.
            </p>
            <div class="form-group">
              <label for="tplLeadFollowup">Follow-up de Leads</label>
              <textarea class="form-textarea" id="tplLeadFollowup">${esc(tpl.leadFollowup || '')}</textarea>
            </div>
            <div class="form-group">
              <label for="tplRenewalReminder">Lembrete de Renovação / Vencimento</label>
              <textarea class="form-textarea" id="tplRenewalReminder">${esc(tpl.renewalReminder || '')}</textarea>
            </div>
            <div class="form-group">
              <label for="tplWelcomeStudent">Boas-vindas ao Novo Aluno</label>
              <textarea class="form-textarea" id="tplWelcomeStudent">${esc(tpl.welcomeStudent || '')}</textarea>
            </div>
            <button type="submit" class="btn-primary">Salvar Planos e Mensagens</button>
          </form>

          <div class="two-col">
            <section class="panel">
              <div class="panel-head">
                <h2 class="panel-title">Equipe com Acesso ao CRM</h2>
                <button type="button" class="btn-primary sm" id="newAdminBtn">${ICONS.plus}<span>Novo Admin</span></button>
              </div>
              <table class="data-table">
                <thead>
                  <tr><th>Nome</th><th>WhatsApp</th><th>Status</th><th>Ações</th></tr>
                </thead>
                <tbody>
                  ${(state.admins || []).map(a => `
                    <tr>
                      <td><strong>${esc(a.name)}</strong></td>
                      <td>${esc(formatPhone(a.phone))}</td>
                      <td><span class="badge ${a.active ? 'ok' : 'muted'}">${a.active ? 'Ativo' : 'Inativo'}</span></td>
                      <td>
                        <div class="row-actions">
                          <button type="button" class="btn-secondary sm" data-edit-admin="${esc(a.id)}">Editar</button>
                          ${a.id !== state.user.id ? `<button type="button" class="btn-danger" style="padding:5px 9px;font-size:0.78rem;" data-del-admin="${esc(a.id)}">Excluir</button>` : ''}
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </section>

            <form class="panel" id="changePassForm">
              <div class="panel-head">
                <h2 class="panel-title">Alterar Minha Senha</h2>
              </div>
              <div class="form-group">
                <label for="newMyPass1">Nova senha (mín. 4 caracteres)</label>
                <input class="form-input" id="newMyPass1" type="password" minlength="4" required placeholder="Digite a nova senha">
              </div>
              <div class="form-group">
                <label for="newMyPass2">Confirmar nova senha</label>
                <input class="form-input" id="newMyPass2" type="password" minlength="4" required placeholder="Repita a nova senha">
              </div>
              <button type="submit" class="btn-secondary">Atualizar minha senha</button>
            </form>
          </div>
        </div>
      </div>
    `;
  }

  // --- Modals ---
  function renderLeadModal() {
    const l = state.leadModal;
    if (!l) return '';
    const plans = getPlans();
    const isEdit = Boolean(l.id);

    return `
      <div class="modal-backdrop" id="leadModalBackdrop">
        <div class="modal-box" role="dialog" aria-modal="true" aria-label="${isEdit ? 'Editar Lead' : 'Novo Lead'}">
          <div class="modal-head">
            <h2 class="modal-title">${isEdit ? esc(l.name) : 'Novo Lead'}</h2>
            <button type="button" class="btn-secondary sm" data-close-modal="lead">Fechar</button>
          </div>

          <form id="leadForm">
            <div class="form-grid-2">
              <div class="form-group">
                <label for="lName">Nome completo *</label>
                <input class="form-input" id="lName" required value="${esc(l.name || '')}" placeholder="Ex: João Silva">
              </div>
              <div class="form-group">
                <label for="lPhone">WhatsApp (com DDD) *</label>
                <input class="form-input" id="lPhone" type="tel" required value="${esc(formatPhone(l.phone || ''))}" placeholder="(66) 99999-9999">
              </div>
              <div class="form-group">
                <label for="lSource">Origem</label>
                <select class="form-select" id="lSource">
                  ${['Instagram', 'WhatsApp Direto', 'Indicação', 'Tráfego Pago', 'Site / Bio', 'Outro'].map(src => `
                    <option value="${esc(src)}" ${l.source === src ? 'selected' : ''}>${esc(src)}</option>
                  `).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="lStage">Etapa do Funil</label>
                <select class="form-select" id="lStage">
                  ${STAGES.map(st => `<option value="${st.id}" ${l.stage === st.id ? 'selected' : ''}>${esc(st.label)}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="lPlan">Plano de Interesse</label>
                <select class="form-select" id="lPlan">
                  ${plans.map(p => `<option value="${esc(p.id)}" ${l.planId === p.id ? 'selected' : ''}>${esc(p.name)} (${esc(fmtMoney(p.price))})</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="lValue">Valor (R$)</label>
                <input class="form-input" id="lValue" type="number" min="0" step="0.01" value="${esc(l.value ?? getPlanById(l.planId).price)}">
              </div>
              <div class="form-group">
                <label for="lFollowUp">Próximo Follow-up</label>
                <input class="form-input" id="lFollowUp" type="date" value="${esc(l.nextFollowUp || '')}">
              </div>
              <div class="form-group">
                <label for="lGoal">Objetivo</label>
                <input class="form-input" id="lGoal" value="${esc(l.goal || '')}" placeholder="Ex: Emagrecimento / Hipertrofia">
              </div>
            </div>

            <div class="form-group">
              <label for="lNotes">Observações gerais</label>
              <textarea class="form-textarea" id="lNotes" placeholder="Resumo da conversa, objeções, rotina...">${esc(l.notes || '')}</textarea>
            </div>

            <div class="modal-foot">
              <div>
                ${isEdit ? `<button type="button" class="btn-danger" id="deleteLeadBtn">Excluir</button>` : ''}
              </div>
              <div class="modal-foot-right">
                ${isEdit ? `
                  <a class="btn-whatsapp" href="${esc(buildWaUrl(l.phone, 'leadFollowup', { nome: (l.name || '').split(' ')[0] }))}" target="_blank" rel="noopener">${ICONS.whatsapp}<span>WhatsApp</span></a>
                  ${l.stage !== 'fechado' ? `<button type="button" class="btn-secondary" id="openConvertFromModalBtn">Converter em Aluno</button>` : ''}
                ` : ''}
                <button type="submit" class="btn-primary">Salvar Lead</button>
              </div>
            </div>
          </form>

          ${isEdit ? `
            <div class="history-box">
              <h3 class="history-title">Histórico & Anotações</h3>
              <div class="history-add">
                <input class="form-input" id="newLeadNoteInput" placeholder="Registrar contato ou observação...">
                <button type="button" class="btn-secondary sm" id="addLeadNoteBtn">Registrar</button>
              </div>
              <div class="history-list">
                ${(l.history || []).slice().reverse().map(h => `
                  <div class="history-item">
                    <div>${esc(h.text)}</div>
                    <div class="history-meta">${esc(fmtDateTimeBr(h.date))} · ${esc(h.by || 'Equipe')}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  function renderConvertModal() {
    const c = state.convertModal;
    if (!c) return '';
    const plans = getPlans();
    return `
      <div class="modal-backdrop" id="convertModalBackdrop">
        <div class="modal-box" role="dialog" aria-modal="true" aria-label="Converter Lead em Aluno" style="max-width:460px;">
          <div class="modal-head">
            <h2 class="modal-title">Converter em Aluno Ativo</h2>
            <button type="button" class="btn-secondary sm" data-close-modal="convert">Fechar</button>
          </div>
          <p style="margin:0 0 14px;color:var(--muted-light);font-size:0.9rem;">
            Convertendo <strong>${esc(c.lead.name)}</strong> para aluno ativo. O lead será movido para <strong>Fechado</strong>.
          </p>
          <form id="convertForm">
            <div class="form-grid-2">
              <div class="form-group">
                <label for="cPlan">Plano</label>
                <select class="form-select" id="cPlan">
                  ${plans.map(p => `<option value="${esc(p.id)}" ${c.planId === p.id ? 'selected' : ''}>${esc(p.name)} (${p.days}d)</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="cValue">Valor (R$)</label>
                <input class="form-input" id="cValue" type="number" min="0" step="0.01" value="${esc(c.value)}" required>
              </div>
              <div class="form-group">
                <label for="cStart">Início</label>
                <input class="form-input" id="cStart" type="date" value="${esc(c.startDate)}" required>
              </div>
              <div class="form-group">
                <label for="cEnd">Vencimento</label>
                <input class="form-input" id="cEnd" type="date" value="${esc(c.endDate)}" required>
              </div>
            </div>
            <div class="form-group">
              <label for="cPayStatus">Status do Pagamento</label>
              <select class="form-select" id="cPayStatus">
                <option value="paid" ${c.paymentStatus === 'paid' ? 'selected' : ''}>Pago (registrar no Financeiro)</option>
                <option value="pending" ${c.paymentStatus === 'pending' ? 'selected' : ''}>Pendente</option>
              </select>
            </div>
            <div class="modal-foot">
              <div></div>
              <div class="modal-foot-right">
                <button type="button" class="btn-secondary" data-close-modal="convert">Cancelar</button>
                <button type="submit" class="btn-primary">Confirmar Conversão</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function renderStudentModal() {
    const s = state.studentModal;
    if (!s) return '';
    const plans = getPlans();
    const isEdit = Boolean(s.id);

    return `
      <div class="modal-backdrop" id="studentModalBackdrop">
        <div class="modal-box" role="dialog" aria-modal="true" aria-label="${isEdit ? 'Editar Aluno' : 'Novo Aluno'}">
          <div class="modal-head">
            <h2 class="modal-title">${isEdit ? esc(s.name) : 'Novo Aluno'}</h2>
            <button type="button" class="btn-secondary sm" data-close-modal="student">Fechar</button>
          </div>
          <form id="studentForm">
            <div class="form-grid-2">
              <div class="form-group">
                <label for="sName">Nome completo *</label>
                <input class="form-input" id="sName" required value="${esc(s.name || '')}">
              </div>
              <div class="form-group">
                <label for="sPhone">WhatsApp (com DDD) *</label>
                <input class="form-input" id="sPhone" type="tel" required value="${esc(formatPhone(s.phone || ''))}" placeholder="(66) 99999-9999">
              </div>
              <div class="form-group">
                <label for="sPlan">Plano</label>
                <select class="form-select" id="sPlan">
                  ${plans.map(p => `<option value="${esc(p.id)}" ${s.planId === p.id ? 'selected' : ''}>${esc(p.name)} (${p.days}d)</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="sValue">Valor (R$)</label>
                <input class="form-input" id="sValue" type="number" min="0" step="0.01" value="${esc(s.value ?? getPlanById(s.planId).price)}" required>
              </div>
              <div class="form-group">
                <label for="sStart">Data de Início</label>
                <input class="form-input" id="sStart" type="date" value="${esc(s.startDate || todayIso())}" required>
              </div>
              <div class="form-group">
                <label for="sEnd">Vencimento do Plano</label>
                <input class="form-input" id="sEnd" type="date" value="${esc(s.endDate || addDaysIso(todayIso(), getPlanById(s.planId).days))}" required>
              </div>
              <div class="form-group">
                <label for="sStatus">Status</label>
                <select class="form-select" id="sStatus">
                  <option value="ativo" ${s.status === 'ativo' ? 'selected' : ''}>Ativo</option>
                  <option value="pausado" ${s.status === 'pausado' ? 'selected' : ''}>Pausado</option>
                  <option value="cancelado" ${s.status === 'cancelado' ? 'selected' : ''}>Cancelado</option>
                </select>
              </div>
              <div class="form-group">
                <label for="sPayStatus">Pagamento</label>
                <select class="form-select" id="sPayStatus">
                  <option value="paid" ${s.paymentStatus !== 'pending' ? 'selected' : ''}>Pago</option>
                  <option value="pending" ${s.paymentStatus === 'pending' ? 'selected' : ''}>Pendente</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label for="sGoal">Objetivo</label>
              <input class="form-input" id="sGoal" value="${esc(s.goal || '')}" placeholder="Ex: Emagrecimento / Hipertrofia">
            </div>
            <div class="form-group">
              <label for="sNotes">Anotações</label>
              <textarea class="form-textarea" id="sNotes" placeholder="Observações de acompanhamento, restrições...">${esc(s.notes || '')}</textarea>
            </div>

            <div class="modal-foot">
              <div>
                ${isEdit ? `<button type="button" class="btn-danger" id="deleteStudentBtn">Excluir</button>` : ''}
              </div>
              <div class="modal-foot-right">
                ${isEdit ? `<a class="btn-whatsapp" href="${esc(buildWaUrl(s.phone, 'welcomeStudent', { nome: (s.name || '').split(' ')[0], plano: s.planName || '', vencimento: fmtDateBr(s.endDate) }))}" target="_blank" rel="noopener">${ICONS.whatsapp}<span>Boas-vindas</span></a>` : ''}
                <button type="submit" class="btn-primary">Salvar Aluno</button>
              </div>
            </div>
          </form>

          ${isEdit ? `
            <div class="history-box">
              <h3 class="history-title">Histórico & Renovações</h3>
              <div class="history-add">
                <input class="form-input" id="newStudentNoteInput" placeholder="Registrar feedback, ajuste ou contato...">
                <button type="button" class="btn-secondary sm" id="addStudentNoteBtn">Registrar</button>
              </div>
              <div class="history-list">
                ${(s.history || []).slice().reverse().map(h => `
                  <div class="history-item">
                    <div>${esc(h.text)}</div>
                    <div class="history-meta">${esc(fmtDateTimeBr(h.date))} · ${esc(h.by || 'Equipe')}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  function renderRenewModal() {
    const r = state.renewModal;
    if (!r) return '';
    const plans = getPlans();
    const curEnd = r.student.endDate;
    const today = todayIso();
    const base = (curEnd && curEnd > today) ? curEnd : today;
    const selPlan = getPlanById(r.planId);
    const previewEnd = addDaysIso(base, selPlan.days);

    return `
      <div class="modal-backdrop" id="renewModalBackdrop">
        <div class="modal-box" role="dialog" aria-modal="true" aria-label="Renovar Plano" style="max-width:440px;">
          <div class="modal-head">
            <h2 class="modal-title">Renovar Plano</h2>
            <button type="button" class="btn-secondary sm" data-close-modal="renew">Fechar</button>
          </div>
          <p style="margin:0 0 14px;color:var(--muted-light);font-size:0.9rem;">
            Aluno: <strong>${esc(r.student.name)}</strong><br>
            Vencimento atual: <strong>${esc(fmtDateBr(curEnd))}</strong> → Novo vencimento: <strong style="color:var(--ok-text);">${esc(fmtDateBr(previewEnd))}</strong>
          </p>
          <form id="renewForm">
            <div class="form-grid-2">
              <div class="form-group">
                <label for="rPlan">Plano da Renovação</label>
                <select class="form-select" id="rPlan">
                  ${plans.map(p => `<option value="${esc(p.id)}" ${r.planId === p.id ? 'selected' : ''}>${esc(p.name)} (+${p.days}d)</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="rValue">Valor (R$)</label>
                <input class="form-input" id="rValue" type="number" min="0" step="0.01" value="${esc(r.value)}" required>
              </div>
              <div class="form-group">
                <label for="rDate">Data do Pagamento</label>
                <input class="form-input" id="rDate" type="date" value="${esc(r.date)}" required>
              </div>
              <div class="form-group">
                <label for="rPayStatus">Status</label>
                <select class="form-select" id="rPayStatus">
                  <option value="paid" ${r.paymentStatus === 'paid' ? 'selected' : ''}>Pago</option>
                  <option value="pending" ${r.paymentStatus === 'pending' ? 'selected' : ''}>Pendente</option>
                </select>
              </div>
            </div>
            <div class="modal-foot">
              <div></div>
              <div class="modal-foot-right">
                <button type="button" class="btn-secondary" data-close-modal="renew">Cancelar</button>
                <button type="submit" class="btn-primary">Confirmar Renovação</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function renderAdminModal() {
    const a = state.adminModal;
    if (!a) return '';
    const isEdit = Boolean(a.id);
    return `
      <div class="modal-backdrop" id="adminModalBackdrop">
        <div class="modal-box" role="dialog" aria-modal="true" aria-label="Administrador do CRM" style="max-width:430px;">
          <div class="modal-head">
            <h2 class="modal-title">${isEdit ? 'Editar Acesso' : 'Novo Admin no CRM'}</h2>
            <button type="button" class="btn-secondary sm" data-close-modal="admin">Fechar</button>
          </div>
          <form id="adminForm">
            <div class="form-group">
              <label for="aName">Nome *</label>
              <input class="form-input" id="aName" required value="${esc(a.name || '')}">
            </div>
            <div class="form-group">
              <label for="aPhone">WhatsApp (com DDD) *</label>
              <input class="form-input" id="aPhone" type="tel" required value="${esc(formatPhone(a.phone || ''))}" placeholder="(66) 99999-9999">
            </div>
            <div class="form-group">
              <label for="aPass">${isEdit ? 'Nova senha (deixe em branco para manter)' : 'Senha inicial (mín. 4 caracteres) *'}</label>
              <input class="form-input" id="aPass" type="password" ${isEdit ? '' : 'required minlength="4"'}>
            </div>
            <div class="form-group">
              <label for="aActive">Status</label>
              <select class="form-select" id="aActive">
                <option value="1" ${a.active !== false ? 'selected' : ''}>Ativo</option>
                <option value="0" ${a.active === false ? 'selected' : ''}>Desativado</option>
              </select>
            </div>
            <div class="modal-foot">
              <div></div>
              <div class="modal-foot-right">
                <button type="button" class="btn-secondary" data-close-modal="admin">Cancelar</button>
                <button type="submit" class="btn-primary">Salvar Acesso</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  // --- Main Render ---
  function render(loginError = '') {
    const root = document.getElementById('app');
    if (state.loading) return;

    if (!state.user) {
      root.innerHTML = renderLogin(loginError);
      bindLoginEvents();
      return;
    }

    let body = '';
    if (state.view === 'today') body = renderTodayView();
    else if (state.view === 'funnel') body = renderFunnelView();
    else if (state.view === 'students') body = renderStudentsView();
    else if (state.view === 'finance') body = renderFinanceView();
    else if (state.view === 'settings') body = renderSettingsView();

    root.innerHTML = `
      <div class="shell">
        ${renderSidebar()}
        <div class="shell-main">
          ${renderMobileChrome()}
          <main>${body}</main>
        </div>
      </div>
      ${renderLeadModal()}
      ${renderConvertModal()}
      ${renderStudentModal()}
      ${renderRenewModal()}
      ${renderAdminModal()}
    `;

    bindAppEvents();
  }

  // --- Login Events ---
  function bindLoginEvents() {
    const phoneEl = document.getElementById('loginPhone');
    maskPhoneInput(phoneEl);
    document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const phone = phoneEl.value.trim();
      state.loginPhoneDraft = phone;
      const password = document.getElementById('loginPass').value;
      const btn = document.getElementById('loginBtn');
      btn.disabled = true;
      btn.textContent = 'Entrando...';
      try {
        const res = await api('login', { phone, password });
        state.user = res.user;
        state.crm = res.crm;
        state.view = 'today';
        render();
      } catch (err) {
        render(err.message);
      }
    });
  }

  async function loadAdminsIfNeeded() {
    try {
      const res = await api('list_admins');
      state.admins = res.admins || [];
      render();
    } catch (err) {
      showToast(err.message);
    }
  }

  function openNewLeadModal() {
    const plan = getPlanById('mensal');
    state.leadModal = {
      name: '',
      phone: '',
      source: 'Instagram',
      goal: '',
      planId: plan.id,
      value: plan.price,
      stage: 'novo',
      nextFollowUp: todayIso(),
      notes: ''
    };
    render();
  }

  function openNewStudentModal() {
    const plan = getPlanById('mensal');
    const today = todayIso();
    state.studentModal = {
      name: '',
      phone: '',
      goal: '',
      planId: plan.id,
      planName: plan.name,
      value: plan.price,
      startDate: today,
      endDate: addDaysIso(today, plan.days),
      status: 'ativo',
      paymentStatus: 'paid',
      notes: ''
    };
    render();
  }

  function openConvertModalById(leadId) {
    const lead = (state.crm?.leads || []).find(l => l.id === leadId);
    if (!lead) return;
    const plan = getPlanById(lead.planId);
    const today = todayIso();
    state.leadModal = null;
    state.convertModal = {
      lead,
      planId: plan.id,
      value: lead.value ?? plan.price,
      startDate: today,
      endDate: addDaysIso(today, plan.days),
      paymentStatus: 'paid'
    };
    render();
  }

  function openRenewModalById(studentId) {
    const s = (state.crm?.students || []).find(x => x.id === studentId);
    if (!s) return;
    const plan = getPlanById(s.planId);
    state.renewModal = {
      student: s,
      planId: plan.id,
      value: s.value ?? plan.price,
      date: todayIso(),
      paymentStatus: 'paid'
    };
    render();
  }

  function bindDynamicListEvents() {
    // Kanban Drag & Drop
    document.querySelectorAll('[data-drag-lead]').forEach(card => {
      card.addEventListener('dragstart', () => {
        state.dragLeadId = card.getAttribute('data-drag-lead');
      });
    });
    document.querySelectorAll('[data-drop-stage]').forEach(col => {
      col.addEventListener('dragover', (e) => {
        e.preventDefault();
        col.classList.add('drag-over');
      });
      col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
      col.addEventListener('drop', async (e) => {
        e.preventDefault();
        col.classList.remove('drag-over');
        const stage = col.getAttribute('data-drop-stage');
        const id = state.dragLeadId;
        state.dragLeadId = null;
        if (!id || !stage) return;
        try {
          const res = await api('move_lead', { id, stage });
          state.crm = res.crm;
          showToast('Lead movido!');
          render();
        } catch (err) {
          showToast(err.message);
        }
      });
    });

    // Open Edit / Renew / Convert Triggers
    document.querySelectorAll('[data-edit-lead]').forEach(el => {
      el.addEventListener('click', () => {
        const l = (state.crm?.leads || []).find(x => x.id === el.getAttribute('data-edit-lead'));
        if (l) {
          state.leadModal = JSON.parse(JSON.stringify(l));
          render();
        }
      });
    });

    document.querySelectorAll('[data-open-convert]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        openConvertModalById(el.getAttribute('data-open-convert'));
      });
    });

    document.querySelectorAll('[data-edit-student]').forEach(el => {
      el.addEventListener('click', () => {
        const s = (state.crm?.students || []).find(x => x.id === el.getAttribute('data-edit-student'));
        if (s) {
          state.studentModal = JSON.parse(JSON.stringify(s));
          render();
        }
      });
    });

    document.querySelectorAll('[data-open-renew]').forEach(el => {
      el.addEventListener('click', () => {
        openRenewModalById(el.getAttribute('data-open-renew'));
      });
    });
  }

  // --- App Events ---
  function bindAppEvents() {
    const doLogout = async () => {
      await api('logout', {}).catch(() => {});
      state.user = null;
      state.crm = null;
      state.admins = [];
      state.view = 'today';
      render();
    };
    document.getElementById('logoutBtn')?.addEventListener('click', doLogout);
    document.getElementById('mobLogoutBtn')?.addEventListener('click', doLogout);

    document.querySelectorAll('[data-nav]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.view = btn.getAttribute('data-nav');
        if (state.view === 'settings') {
          state.plansDraft = JSON.parse(JSON.stringify(getPlans()));
          loadAdminsIfNeeded();
        }
        render();
        window.scrollTo({ top: 0, behavior: 'instant' });
      });
    });

    document.querySelectorAll('[data-jump-stage]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.view = 'funnel';
        state.funnelMode = 'list';
        state.leadStageFilter = btn.getAttribute('data-jump-stage');
        render();
      });
    });

    document.getElementById('newLeadQuickBtn')?.addEventListener('click', openNewLeadModal);
    document.getElementById('newLeadBtn')?.addEventListener('click', openNewLeadModal);
    document.getElementById('newStudentQuickBtn')?.addEventListener('click', openNewStudentModal);
    document.getElementById('newStudentBtn')?.addEventListener('click', openNewStudentModal);

    // Funnel controls
    const leadSearch = document.getElementById('leadSearchInput');
    leadSearch?.addEventListener('input', (e) => {
      state.leadSearch = e.target.value;
      const container = document.getElementById('funnelResults');
      if (container) {
        container.innerHTML = renderFunnelContent();
        bindDynamicListEvents();
      }
    });

    document.querySelectorAll('[data-funnel-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.funnelMode = btn.getAttribute('data-funnel-mode');
        render();
      });
    });

    document.querySelectorAll('[data-stage-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.leadStageFilter = btn.getAttribute('data-stage-filter');
        render();
      });
    });

    document.getElementById('exportLeadsBtn')?.addEventListener('click', () => {
      const leads = getFilteredLeads();
      const rows = [['Nome', 'WhatsApp', 'Origem', 'Etapa', 'Plano', 'Valor', 'Follow-up', 'Objetivo']];
      leads.forEach(l => {
        rows.push([
          l.name,
          formatPhone(l.phone),
          l.source || '',
          getStageObj(l.stage).label,
          getPlanById(l.planId).name,
          String(l.value || 0),
          fmtDateBr(l.nextFollowUp),
          l.goal || ''
        ]);
      });
      downloadCsv(`ares-crm-leads-${todayIso()}.csv`, rows);
      showToast('CSV de leads exportado!');
    });

    // Students controls
    const stuSearch = document.getElementById('studentSearchInput');
    stuSearch?.addEventListener('input', (e) => {
      state.studentSearch = e.target.value;
      const wrap = document.getElementById('studentsTableWrap');
      if (wrap) {
        wrap.innerHTML = renderStudentsTableBody();
        bindDynamicListEvents();
      }
    });

    document.getElementById('studentSortSelect')?.addEventListener('change', (e) => {
      state.studentSort = e.target.value;
      render();
    });

    document.querySelectorAll('[data-stu-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.studentFilter = btn.getAttribute('data-stu-filter');
        render();
      });
    });

    document.getElementById('exportStudentsBtn')?.addEventListener('click', () => {
      const students = state.crm?.students || [];
      const rows = [['Nome', 'WhatsApp', 'Plano', 'Valor', 'Início', 'Vencimento', 'Status', 'Pagamento']];
      students.forEach(s => {
        rows.push([
          s.name,
          formatPhone(s.phone),
          s.planName || '',
          String(s.value || 0),
          fmtDateBr(s.startDate),
          fmtDateBr(s.endDate),
          s.status || '',
          s.paymentStatus === 'pending' ? 'Pendente' : 'Pago'
        ]);
      });
      downloadCsv(`ares-crm-alunos-${todayIso()}.csv`, rows);
      showToast('CSV de alunos exportado!');
    });

    bindDynamicListEvents();

    // Modal close buttons & backdrop clicks
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        const which = btn.getAttribute('data-close-modal');
        if (which === 'lead') state.leadModal = null;
        if (which === 'convert') state.convertModal = null;
        if (which === 'student') state.studentModal = null;
        if (which === 'renew') state.renewModal = null;
        if (which === 'admin') state.adminModal = null;
        render();
      });
    });

    // Lead Modal Events
    if (state.leadModal) {
      maskPhoneInput(document.getElementById('lPhone'));
      document.getElementById('lPlan')?.addEventListener('change', (e) => {
        const p = getPlanById(e.target.value);
        const vEl = document.getElementById('lValue');
        if (vEl) vEl.value = p.price;
      });
      document.getElementById('openConvertFromModalBtn')?.addEventListener('click', () => {
        if (state.leadModal?.id) openConvertModalById(state.leadModal.id);
      });
      document.getElementById('deleteLeadBtn')?.addEventListener('click', async () => {
        if (!state.leadModal?.id) return;
        try {
          const res = await api('delete_lead', { id: state.leadModal.id });
          state.crm = res.crm;
          state.leadModal = null;
          showToast('Lead excluído.');
          render();
        } catch (err) {
          showToast(err.message);
        }
      });
      document.getElementById('addLeadNoteBtn')?.addEventListener('click', async () => {
        const inp = document.getElementById('newLeadNoteInput');
        const text = inp?.value.trim() || '';
        if (!text || !state.leadModal?.id) return;
        try {
          const res = await api('add_lead_note', { id: state.leadModal.id, text });
          state.crm = res.crm;
          state.leadModal = JSON.parse(JSON.stringify((state.crm.leads || []).find(x => x.id === state.leadModal.id) || state.leadModal));
          showToast('Anotação registrada!');
          render();
        } catch (err) {
          showToast(err.message);
        }
      });
      document.getElementById('leadForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const res = await api('save_lead', {
            id: state.leadModal.id || '',
            name: document.getElementById('lName').value.trim(),
            phone: document.getElementById('lPhone').value.trim(),
            source: document.getElementById('lSource').value,
            stage: document.getElementById('lStage').value,
            planId: document.getElementById('lPlan').value,
            value: parseFloat(document.getElementById('lValue').value) || 0,
            nextFollowUp: document.getElementById('lFollowUp').value,
            goal: document.getElementById('lGoal').value.trim(),
            notes: document.getElementById('lNotes').value.trim()
          });
          state.crm = res.crm;
          state.leadModal = null;
          showToast('Lead salvo!');
          render();
        } catch (err) {
          showToast(err.message);
        }
      });
    }

    // Convert Modal Events
    if (state.convertModal) {
      document.getElementById('cPlan')?.addEventListener('change', (e) => {
        const p = getPlanById(e.target.value);
        const start = document.getElementById('cStart')?.value || todayIso();
        document.getElementById('cValue').value = p.price;
        document.getElementById('cEnd').value = addDaysIso(start, p.days);
      });
      document.getElementById('cStart')?.addEventListener('change', (e) => {
        const p = getPlanById(document.getElementById('cPlan').value);
        document.getElementById('cEnd').value = addDaysIso(e.target.value, p.days);
      });
      document.getElementById('convertForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const res = await api('convert_lead', {
            id: state.convertModal.lead.id,
            planId: document.getElementById('cPlan').value,
            value: parseFloat(document.getElementById('cValue').value) || 0,
            startDate: document.getElementById('cStart').value,
            endDate: document.getElementById('cEnd').value,
            paymentStatus: document.getElementById('cPayStatus').value
          });
          state.crm = res.crm;
          state.convertModal = null;
          showToast('Lead convertido em Aluno Ativo!');
          render();
        } catch (err) {
          showToast(err.message);
        }
      });
    }

    // Student Modal Events
    if (state.studentModal) {
      maskPhoneInput(document.getElementById('sPhone'));
      document.getElementById('sPlan')?.addEventListener('change', (e) => {
        const p = getPlanById(e.target.value);
        const start = document.getElementById('sStart')?.value || todayIso();
        document.getElementById('sValue').value = p.price;
        document.getElementById('sEnd').value = addDaysIso(start, p.days);
      });
      document.getElementById('deleteStudentBtn')?.addEventListener('click', async () => {
        if (!state.studentModal?.id) return;
        try {
          const res = await api('delete_student', { id: state.studentModal.id });
          state.crm = res.crm;
          state.studentModal = null;
          showToast('Aluno excluído.');
          render();
        } catch (err) {
          showToast(err.message);
        }
      });
      document.getElementById('addStudentNoteBtn')?.addEventListener('click', async () => {
        const inp = document.getElementById('newStudentNoteInput');
        const text = inp?.value.trim() || '';
        if (!text || !state.studentModal?.id) return;
        try {
          const res = await api('add_student_note', { id: state.studentModal.id, text });
          state.crm = res.crm;
          state.studentModal = JSON.parse(JSON.stringify((state.crm.students || []).find(x => x.id === state.studentModal.id) || state.studentModal));
          showToast('Anotação registrada!');
          render();
        } catch (err) {
          showToast(err.message);
        }
      });
      document.getElementById('studentForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const plan = getPlanById(document.getElementById('sPlan').value);
        try {
          const res = await api('save_student', {
            id: state.studentModal.id || '',
            name: document.getElementById('sName').value.trim(),
            phone: document.getElementById('sPhone').value.trim(),
            planId: plan.id,
            planName: plan.name,
            value: parseFloat(document.getElementById('sValue').value) || 0,
            startDate: document.getElementById('sStart').value,
            endDate: document.getElementById('sEnd').value,
            status: document.getElementById('sStatus').value,
            paymentStatus: document.getElementById('sPayStatus').value,
            goal: document.getElementById('sGoal').value.trim(),
            notes: document.getElementById('sNotes').value.trim()
          });
          state.crm = res.crm;
          state.studentModal = null;
          showToast('Aluno salvo!');
          render();
        } catch (err) {
          showToast(err.message);
        }
      });
    }

    // Renew Modal Events
    if (state.renewModal) {
      document.getElementById('rPlan')?.addEventListener('change', (e) => {
        const p = getPlanById(e.target.value);
        state.renewModal.planId = p.id;
        state.renewModal.value = p.price;
        render();
      });
      document.getElementById('renewForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const res = await api('renew_student', {
            id: state.renewModal.student.id,
            planId: document.getElementById('rPlan').value,
            value: parseFloat(document.getElementById('rValue').value) || 0,
            date: document.getElementById('rDate').value,
            paymentStatus: document.getElementById('rPayStatus').value
          });
          state.crm = res.crm;
          state.renewModal = null;
          showToast('Plano renovado com sucesso!');
          render();
        } catch (err) {
          showToast(err.message);
        }
      });
    }

    // Settings Events
    if (state.view === 'settings') {
      document.querySelectorAll('[data-plan-idx]').forEach(inp => {
        inp.addEventListener('input', () => {
          const idx = Number(inp.getAttribute('data-plan-idx'));
          const field = inp.getAttribute('data-plan-field');
          if (!state.plansDraft || !state.plansDraft[idx]) return;
          state.plansDraft[idx][field] = field === 'name' ? inp.value : (parseFloat(inp.value) || 0);
        });
      });

      document.getElementById('addPlanRowBtn')?.addEventListener('click', () => {
        if (!state.plansDraft) state.plansDraft = JSON.parse(JSON.stringify(getPlans()));
        state.plansDraft.push({ id: '', name: 'Novo Plano', days: 30, price: 250 });
        render();
      });

      document.querySelectorAll('[data-del-plan]').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-del-plan'));
          if (state.plansDraft && state.plansDraft.length > 1) {
            state.plansDraft.splice(idx, 1);
            render();
          }
        });
      });

      document.getElementById('settingsForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const res = await api('save_settings', {
            plans: state.plansDraft || getPlans(),
            templates: {
              leadFollowup: document.getElementById('tplLeadFollowup').value,
              renewalReminder: document.getElementById('tplRenewalReminder').value,
              welcomeStudent: document.getElementById('tplWelcomeStudent').value
            }
          });
          state.crm = res.crm;
          state.plansDraft = JSON.parse(JSON.stringify(getPlans()));
          showToast('Configurações salvas!');
          render();
        } catch (err) {
          showToast(err.message);
        }
      });

      document.getElementById('newAdminBtn')?.addEventListener('click', () => {
        state.adminModal = { name: '', phone: '', active: true };
        render();
      });

      document.querySelectorAll('[data-edit-admin]').forEach(btn => {
        btn.addEventListener('click', () => {
          const a = state.admins.find(x => x.id === btn.getAttribute('data-edit-admin'));
          if (a) {
            state.adminModal = Object.assign({}, a);
            render();
          }
        });
      });

      document.querySelectorAll('[data-del-admin]').forEach(btn => {
        btn.addEventListener('click', async () => {
          try {
            const res = await api('delete_admin', { id: btn.getAttribute('data-del-admin') });
            state.admins = res.admins || [];
            showToast('Acesso removido.');
            render();
          } catch (err) {
            showToast(err.message);
          }
        });
      });

      document.getElementById('changePassForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const p1 = document.getElementById('newMyPass1').value;
        const p2 = document.getElementById('newMyPass2').value;
        if (p1 !== p2) {
          showToast('As senhas não conferem.');
          return;
        }
        try {
          await api('change_password', { newPassword: p1 });
          document.getElementById('newMyPass1').value = '';
          document.getElementById('newMyPass2').value = '';
          showToast('Senha atualizada com sucesso!');
        } catch (err) {
          showToast(err.message);
        }
      });
    }

    if (state.adminModal) {
      maskPhoneInput(document.getElementById('aPhone'));
      document.getElementById('adminForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const res = await api('save_admin', {
            id: state.adminModal.id || '',
            name: document.getElementById('aName').value.trim(),
            phone: document.getElementById('aPhone').value.trim(),
            password: document.getElementById('aPass').value,
            active: document.getElementById('aActive').value === '1'
          });
          state.admins = res.admins || [];
          state.adminModal = null;
          showToast('Acesso salvo!');
          render();
        } catch (err) {
          showToast(err.message);
        }
      });
    }
  }

  // Boot
  (async function init() {
    try {
      const res = await api('me');
      if (res.authenticated) {
        state.user = res.user;
        state.crm = res.crm;
      }
    } catch (e) {
      // ignore boot errors, show login
    } finally {
      state.loading = false;
      render();
    }
  })();
})();
