const STORAGE_KEY = 'stash-savings-v1';

const DEFAULT_THEME = { color: '#28614d', dark: false };

const THEME_PRESETS = [
  { name: 'Sage', color: '#28614d' },
  { name: 'Ocean', color: '#245c8a' },
  { name: 'Indigo', color: '#4b4ca6' },
  { name: 'Plum', color: '#7a3b69' },
  { name: 'Terracotta', color: '#a64d38' },
  { name: 'Amber', color: '#9a6318' },
  { name: 'Teal', color: '#1d6f6a' },
  { name: 'Charcoal', color: '#394240' }
];

function normalizeHex(hex) {
  if (typeof hex !== 'string') return DEFAULT_THEME.color;
  const clean = hex.trim();
  return /^#[0-9a-f]{6}$/i.test(clean) ? clean.toLowerCase() : DEFAULT_THEME.color;
}

function hexToRgb(hex) {
  const clean = normalizeHex(hex).slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16)
  };
}

function mixHex(hex1, hex2, t) {
  const a = hexToRgb(hex1);
  const b = hexToRgb(hex2);
  const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(a.r + (b.r - a.r) * t).toString(16).padStart(2, '0');
  const g = clamp(a.g + (b.g - a.g) * t).toString(16).padStart(2, '0');
  const bl = clamp(a.b + (b.b - a.b) * t).toString(16).padStart(2, '0');
  return `#${r}${g}${bl}`;
}

function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = c => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function applyTheme(themeConfig) {
  const color = normalizeHex(themeConfig?.color);
  const dark = Boolean(themeConfig?.dark);
  const root = document.documentElement.style;

  const effectiveAccent = dark && luminance(color) < 0.12 ? mixHex(color, '#ffffff', 0.25) : color;
  const accentFg = luminance(effectiveAccent) > 0.42 ? '#17201b' : '#ffffff';

  const vars = dark
    ? {
        '--bg': mixHex('#111413', color, 0.07),
        '--surface': mixHex('#191e1c', color, 0.08),
        '--surface-alt': mixHex('#212825', color, 0.10),
        '--surface-hover': mixHex('#29322e', color, 0.14),
        '--surface-glass': 'rgba(20, 26, 23, 0.65)',
        '--sage': mixHex('#1a201d', color, 0.20),
        '--sage-border': mixHex('#262f2b', color, 0.32),
        '--green': effectiveAccent,
        '--accent-fg': accentFg,
        '--green-soft': mixHex('#1c2420', color, 0.32),
        '--green-text': mixHex(color, '#ffffff', 0.55),
        '--text': '#edf2ee',
        '--text-soft': '#bcc7c0',
        '--italic-accent': mixHex(color, '#ffffff', 0.45),
        '--muted': '#919d96',
        '--line': mixHex('#28302c', color, 0.14),
        '--input-bg': mixHex('#141917', color, 0.08),
        '--input-border': mixHex('#313b36', color, 0.18),
        '--track-bg': mixHex('#252d29', color, 0.16),
        '--alloc-spent': mixHex('#6f7e76', color, 0.25),
        '--alloc-left': mixHex(color, '#ffffff', 0.35),
        '--danger': '#e07b6f',
        '--danger-bg': '#38201e',
        '--warning-bg': '#35291a',
        '--warning-text': '#ebb06c'
      }
    : {
        '--bg': mixHex('#f9faf9', color, 0.05),
        '--surface': '#ffffff',
        '--surface-alt': mixHex('#f5f6f5', color, 0.06),
        '--surface-hover': mixHex('#eff1ef', color, 0.09),
        '--surface-glass': 'rgba(255, 255, 255, 0.76)',
        '--sage': mixHex('#ffffff', color, 0.12),
        '--sage-border': mixHex('#ffffff', color, 0.24),
        '--green': effectiveAccent,
        '--accent-fg': accentFg,
        '--green-soft': mixHex('#ffffff', color, 0.20),
        '--green-text': luminance(color) > 0.42 ? mixHex(color, '#141a16', 0.45) : mixHex(color, '#141a16', 0.15),
        '--text': mixHex('#1d2420', color, 0.10),
        '--text-soft': mixHex('#49544e', color, 0.12),
        '--italic-accent': mixHex('#6f7b74', color, 0.30),
        '--muted': mixHex('#76807a', color, 0.08),
        '--line': mixHex('#e8ebe8', color, 0.10),
        '--input-bg': '#ffffff',
        '--input-border': mixHex('#dfe3df', color, 0.12),
        '--track-bg': mixHex('#eaeeea', color, 0.12),
        '--alloc-spent': mixHex('#55635c', color, 0.22),
        '--alloc-left': mixHex('#ffffff', color, 0.42),
        '--danger': '#a45146',
        '--danger-bg': '#fae8e5',
        '--warning-bg': '#fbf1e4',
        '--warning-text': '#93591f'
      };

  Object.entries(vars).forEach(([k, v]) => root.setProperty(k, v));

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', vars['--bg']);
}

const CATEGORIES = [
  { id: 'Bills & Utilities', color: '#4a7c9b' },
  { id: 'Food & Groceries', color: '#c47f2c' },
  { id: 'Transport', color: '#2e8b7a' },
  { id: 'Savings', color: '#28614d' },
  { id: 'Debt & Loans', color: '#b85c4f' },
  { id: 'Shopping & Wants', color: '#7d5b8c' },
  { id: 'Health & Care', color: '#5a8a63' },
  { id: 'Other', color: '#7d887f' }
];

const CURRENCY_LABELS = {
  PHP: 'PHP ₱',
  USD: 'USD $',
  SGD: 'SGD $',
  EUR: 'EUR €',
  GBP: 'GBP £',
  JPY: 'JPY ¥',
  AUD: 'AUD $',
  CAD: 'CAD $',
  MYR: 'MYR RM',
  IDR: 'IDR Rp',
  INR: 'INR ₹',
  KRW: 'KRW ₩'
};

const newId = () =>
  globalThis.crypto?.randomUUID?.() ||
  `${Date.now()}-${Math.random().toString(16).slice(2)}`;

function todayYMD() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function daysAgoYMD(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseLocalDate(dateStr) {
  if (!dateStr) return new Date();
  return new Date(`${dateStr}T12:00:00`);
}

function categoryColor(name) {
  return CATEGORIES.find(c => c.id === name)?.color || '#7d887f';
}

function normalizeState(raw) {
  const base = {
    currency: 'PHP',
    theme: { ...DEFAULT_THEME },
    paydays: [],
    quickExpenses: [],
    goals: []
  };
  const parsed = raw && typeof raw === 'object' ? raw : {};
  const currency = typeof parsed.currency === 'string' && parsed.currency ? parsed.currency : base.currency;
  const theme = {
    color: normalizeHex(parsed.theme?.color),
    dark: Boolean(parsed.theme?.dark)
  };

  const paydays = Array.isArray(parsed.paydays)
    ? parsed.paydays.map(p => {
        const rawExpenses = Array.isArray(p.expenses)
          ? p.expenses
          : Array.isArray(p.deductions)
          ? p.deductions
          : [];
        return {
          id: p.id || newId(),
          date: typeof p.date === 'string' && p.date ? p.date : todayYMD(),
          title: typeof p.title === 'string' ? p.title : '',
          source: typeof p.source === 'string' && p.source ? p.source : 'Salary',
          income: Math.max(0, Number(p.income) || 0),
          notes: typeof p.notes === 'string' ? p.notes : '',
          expenses: rawExpenses.map(e => ({
            id: e.id || newId(),
            name: String(e.name || '').trim() || 'Expense',
            amount: Math.max(0, Number(e.amount) || 0),
            category: CATEGORIES.some(c => c.id === e.category) ? e.category : 'Other',
            paid: typeof e.paid === 'boolean' ? e.paid : true
          }))
        };
      })
    : [];

  const quickExpenses = Array.isArray(parsed.quickExpenses)
    ? parsed.quickExpenses.map(tx => ({
        id: tx.id || newId(),
        date: typeof tx.date === 'string' && tx.date ? tx.date : todayYMD(),
        name: String(tx.name || '').trim() || 'Transaction',
        amount: Math.max(0, Number(tx.amount) || 0),
        type: tx.type === 'income' ? 'income' : 'expense',
        category: CATEGORIES.some(c => c.id === tx.category) ? tx.category : 'Other',
        note: typeof tx.note === 'string' ? tx.note : ''
      }))
    : [];

  const goals = Array.isArray(parsed.goals)
    ? parsed.goals.map(g => ({
        id: g.id || newId(),
        name: String(g.name || '').trim() || 'Savings Goal',
        target: Math.max(0.01, Number(g.target) || 0.01),
        saved: Math.max(0, Number(g.saved) || 0),
        deadline: typeof g.deadline === 'string' ? g.deadline : ''
      }))
    : [];

  const accounts = Array.isArray(parsed.accounts)
    ? parsed.accounts.map(a => ({
        id: a.id || newId(),
        name: String(a.name || '').trim() || 'Bank account',
        startBalance: Number(a.startBalance) || 0
      }))
    : [];

  const accountIds = new Set(accounts.map(a => a.id));
  const bankTx = Array.isArray(parsed.bankTx)
    ? parsed.bankTx
        .filter(t => accountIds.has(t.accountId))
        .map(t => ({
          id: t.id || newId(),
          accountId: t.accountId,
          type: ['withdraw', 'purchase', 'deposit'].includes(t.type) ? t.type : 'withdraw',
          date: typeof t.date === 'string' && t.date ? t.date : todayYMD(),
          name: String(t.name || '').trim() || 'Transaction',
          amount: Math.max(0, Number(t.amount) || 0),
          note: typeof t.note === 'string' ? t.note : '',
          category: CATEGORIES.some(c => c.id === t.category) ? t.category : 'Other',
          putBack: Boolean(t.putBack),
          returnedAmount: Math.max(0, Number(t.returnedAmount) || 0),
          returnFor: typeof t.returnFor === 'string' ? t.returnFor : '',
          expenseId: typeof t.expenseId === 'string' ? t.expenseId : ''
        }))
    : [];

  return { currency, theme, paydays, quickExpenses, goals, accounts, bankTx };
}

let state;
try {
  state = normalizeState(JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'));
} catch {
  state = normalizeState({});
}

const uiState = {
  activeTab: 'paydays',
  period: 'month',
  selectedMonth: todayYMD().slice(0, 7),
  paydaySearch: '',
  paydayStatus: 'all',
  dailySearch: '',
  dailyCategory: 'all'
};

const money = amount => {
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: state.currency,
      maximumFractionDigits: 2
    }).format(Number(amount) || 0);
  } catch {
    return `${state.currency} ${(Number(amount) || 0).toFixed(2)}`;
  }
};

const escapeHtml = value =>
  String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  render();
}

function getAvailableMonths() {
  const months = new Set([todayYMD().slice(0, 7)]);
  state.paydays.forEach(p => {
    if (p.date) months.add(p.date.slice(0, 7));
  });
  state.quickExpenses.forEach(tx => {
    if (tx.date) months.add(tx.date.slice(0, 7));
  });
  return [...months].sort((a, b) => b.localeCompare(a));
}

function inSelectedPeriod(dateStr) {
  if (!dateStr) return false;
  if (uiState.period === 'all') return true;
  if (uiState.period === '30d') return dateStr >= daysAgoYMD(29);
  return dateStr.slice(0, 7) === uiState.selectedMonth;
}

function formatMonthLabel(ym) {
  const [year, month] = ym.split('-').map(Number);
  if (!year || !month) return ym;
  return new Date(year, month - 1, 15).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric'
  });
}

function formatShortDate(dateStr) {
  return parseLocalDate(dateStr).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

function paydayExpensesSum(payday) {
  return payday.expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
}

function paydayPaidSum(payday) {
  return payday.expenses
    .filter(item => item.paid !== false)
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
}

function populateCategorySelects() {
  const categoryOptions = CATEGORIES.map(
    cat => `<option value="${escapeHtml(cat.id)}">${escapeHtml(cat.id)}</option>`
  ).join('');
  document.querySelector('#payday-expense-category').innerHTML = categoryOptions;
  document.querySelector('#quick-tx-category').innerHTML = categoryOptions;
  document.querySelector('#bank-tx-category').innerHTML = categoryOptions;
  document.querySelector('#daily-category-filter').innerHTML =
    `<option value="all">All categories</option>${categoryOptions}`;
}

function renderPeriodControls() {
  document.querySelectorAll('#period-pills .period-pill').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.period === uiState.period);
  });

  const monthSelect = document.querySelector('#month-filter');
  const months = getAvailableMonths();
  if (!months.includes(uiState.selectedMonth)) {
    uiState.selectedMonth = months[0];
  }
  monthSelect.hidden = uiState.period !== 'month';
  monthSelect.innerHTML = months
    .map(m => `<option value="${escapeHtml(m)}">${escapeHtml(formatMonthLabel(m))}</option>`)
    .join('');
  monthSelect.value = uiState.selectedMonth;
}

function renderSummary() {
  const summary = document.querySelector('#latest-summary');
  const hasAnyData = state.paydays.length > 0 || state.quickExpenses.length > 0;

  if (!hasAnyData) {
    summary.innerHTML = `
      <div class="welcome-card">
        <div>
          <span class="welcome-icon">↗</span>
          <p class="eyebrow">READY WHEN YOU ARE</p>
          <h2>Start tracking your money</h2>
          <p>Add your next payday, check off bills as you pay them, or log a quick daily expense.</p>
        </div>
        <button class="primary" data-first-salary type="button">Add payday</button>
      </div>`;
    summary.querySelector('[data-first-salary]').onclick = () => openSalaryDialog();
    return;
  }

  const periodPaydays = state.paydays.filter(p => inSelectedPeriod(p.date));
  const periodTx = state.quickExpenses.filter(tx => inSelectedPeriod(tx.date));

  const paydayIncome = periodPaydays.reduce((sum, p) => sum + p.income, 0);
  const extraIncome = periodTx
    .filter(tx => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const moneyIn = paydayIncome + extraIncome;

  const paydayPlanned = periodPaydays.reduce((sum, p) => sum + paydayExpensesSum(p), 0);
  const paydayPaid = periodPaydays.reduce((sum, p) => sum + paydayPaidSum(p), 0);
  const unpaidTotal = Math.max(0, paydayPlanned - paydayPaid);
  const unpaidCount = periodPaydays.reduce(
    (count, p) => count + p.expenses.filter(e => e.paid === false).length,
    0
  );

  const dailySpend = periodTx
    .filter(tx => tx.type !== 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const moneyOut = paydayPlanned + dailySpend;
  const netLeft = moneyIn - moneyOut;
  const cashBeforeUnpaid = moneyIn - paydayPaid - dailySpend;

  const savedInPeriod =
    periodPaydays.reduce(
      (sum, p) =>
        sum +
        p.expenses
          .filter(e => e.category === 'Savings')
          .reduce((s, e) => s + e.amount, 0),
      0
    ) +
    periodTx
      .filter(tx => tx.type !== 'income' && tx.category === 'Savings')
      .reduce((sum, tx) => sum + tx.amount, 0);

  const periodTitle =
    uiState.period === 'all'
      ? 'All-time overview'
      : uiState.period === '30d'
      ? 'Last 30 days'
      : formatMonthLabel(uiState.selectedMonth);

  const nonSavingsSpent = Math.max(0, paydayPaid + dailySpend - savedInPeriod);
  const barBase = Math.max(moneyIn, nonSavingsSpent + unpaidTotal + savedInPeriod, 1);
  const spentPct = (nonSavingsSpent / barBase) * 100;
  const unpaidPct = (unpaidTotal / barBase) * 100;
  const savedPct = (savedInPeriod / barBase) * 100;
  const leftPct = Math.max(0, 100 - spentPct - unpaidPct - savedPct);

  const noPeriodData = periodPaydays.length === 0 && periodTx.length === 0;

  summary.innerHTML = `
    <div class="summary-top">
      <div>
        <p class="eyebrow">MONEY OVERVIEW</p>
        <h2>${escapeHtml(periodTitle)}</h2>
        <span class="summary-pill">${periodPaydays.length} ${periodPaydays.length === 1 ? 'payday' : 'paydays'} · ${periodTx.length} daily ${periodTx.length === 1 ? 'entry' : 'entries'}</span>
      </div>
      <div class="summary-hero-balance ${netLeft < 0 ? 'negative' : ''}">
        <span>LEFT OVER AFTER ALL BILLS</span>
        <strong>${money(netLeft)}</strong>
      </div>
    </div>

    <div class="summary-grid">
      <div class="summary-item">
        <span>Money in</span>
        <strong>${money(moneyIn)}</strong>
        <small>${extraIncome > 0 ? `Incl. ${money(extraIncome)} extra` : 'Payday income'}</small>
      </div>
      <div class="summary-item">
        <span>Money out</span>
        <strong>${money(moneyOut)}</strong>
        <small>${dailySpend > 0 ? `Incl. ${money(dailySpend)} daily` : 'Planned bills'}</small>
      </div>
      <div class="summary-item ${unpaidTotal > 0 ? 'warning' : 'remaining'}">
        <span>${unpaidTotal > 0 ? 'Unpaid bills' : 'Bills status'}</span>
        <strong>${unpaidTotal > 0 ? money(unpaidTotal) : 'All paid'}</strong>
        <small>${unpaidTotal > 0 ? `${unpaidCount} ${unpaidCount === 1 ? 'bill' : 'bills'} left` : 'Nothing pending'}</small>
      </div>
      <div class="summary-item remaining">
        <span>Saved</span>
        <strong>${money(savedInPeriod)}</strong>
        <small>${moneyIn > 0 ? `${Math.round((savedInPeriod / moneyIn) * 100)}% of income` : 'Savings category'}</small>
      </div>
    </div>

    ${
      moneyIn > 0 || moneyOut > 0
        ? `
      <div class="allocation-bar-wrap">
        <div class="allocation-bar" aria-label="Income allocation">
          <div class="alloc-seg-spent" style="width:${spentPct.toFixed(1)}%"></div>
          <div class="alloc-seg-unpaid" style="width:${unpaidPct.toFixed(1)}%"></div>
          <div class="alloc-seg-saved" style="width:${savedPct.toFixed(1)}%"></div>
          <div class="alloc-seg-left" style="width:${leftPct.toFixed(1)}%"></div>
        </div>
        <div class="allocation-legend">
          <span class="legend-item"><i class="legend-dot" style="background:var(--alloc-spent)"></i>Spent (${money(nonSavingsSpent)})</span>
          ${unpaidTotal > 0 ? `<span class="legend-item"><i class="legend-dot" style="background:#d19655"></i>Unpaid (${money(unpaidTotal)})</span>` : ''}
          ${savedInPeriod > 0 ? `<span class="legend-item"><i class="legend-dot" style="background:var(--green)"></i>Saved (${money(savedInPeriod)})</span>` : ''}
          ${netLeft > 0 ? `<span class="legend-item"><i class="legend-dot" style="background:var(--alloc-left)"></i>Unallocated (${money(netLeft)})</span>` : ''}
        </div>
      </div>`
        : ''
    }

    ${
      state.accounts.length
        ? `<div class="cash-note">
             <span>Total in bank accounts${totalOwedBack() > 0 ? ` · ${money(totalOwedBack())} to put back` : ''}:</span>
             <strong>${money(totalBankBalance())}</strong>
           </div>`
        : ''
    }

    ${
      unpaidTotal > 0
        ? `<div class="cash-note">
             <span>Cash on hand right now (before paying ${unpaidCount} unpaid ${unpaidCount === 1 ? 'bill' : 'bills'}):</span>
             <strong>${money(cashBeforeUnpaid)}</strong>
           </div>`
        : ''
    }

    ${
      noPeriodData
        ? `<div class="cash-note">
             <span>No records in this period yet.</span>
             <button type="button" class="secondary" data-switch-all>View all time</button>
           </div>`
        : ''
    }
  `;

  const switchAllBtn = summary.querySelector('[data-switch-all]');
  if (switchAllBtn) {
    switchAllBtn.onclick = () => {
      uiState.period = 'all';
      render();
    };
  }
}

function renderPaydaysTab() {
  const list = document.querySelector('#payday-list');
  const query = uiState.paydaySearch.trim().toLowerCase();

  const records = [...state.paydays]
    .filter(p => inSelectedPeriod(p.date))
    .filter(p => {
      const unpaidCount = p.expenses.filter(e => e.paid === false).length;
      if (uiState.paydayStatus === 'unpaid' && unpaidCount === 0) return false;
      if (uiState.paydayStatus === 'settled' && unpaidCount > 0) return false;
      if (!query) return true;
      const haystack = [
        p.title,
        p.source,
        p.notes,
        p.date,
        ...p.expenses.map(e => `${e.name} ${e.category}`)
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  document.querySelector('#count-paydays').textContent = state.paydays.filter(p =>
    inSelectedPeriod(p.date)
  ).length;

  if (!records.length) {
    list.innerHTML = `<div class="empty-state">${
      state.paydays.length
        ? 'No paydays match your current period or filter.'
        : 'Your saved paydays will appear here. Tap “Add payday” to create your first plan.'
    }</div>`;
    return;
  }

  list.innerHTML = records
    .map(payday => {
      const expenses = payday.expenses;
      const planned = paydayExpensesSum(payday);
      const paidSum = paydayPaidSum(payday);
      const remaining = payday.income - planned;
      const cashNow = payday.income - paidSum;
      const paidCount = expenses.filter(e => e.paid !== false).length;
      const unpaidCount = expenses.length - paidCount;
      const progressPct = expenses.length ? Math.round((paidCount / expenses.length) * 100) : 100;

      const itemsHtml = expenses.length
        ? expenses
            .map(item => {
              const isPaid = item.paid !== false;
              return `
                <div class="expense-line ${isPaid ? 'is-paid' : ''}">
                  <input type="checkbox" class="expense-check" data-toggle-paid="${escapeHtml(payday.id)}:${escapeHtml(item.id)}" ${isPaid ? 'checked' : ''} aria-label="Mark ${escapeHtml(item.name)} as paid">
                  <div class="expense-info">
                    <span class="expense-title">${escapeHtml(item.name)}</span>
                    <span class="expense-cat-tag"><i class="cat-dot" style="background:${categoryColor(item.category)}"></i>${escapeHtml(item.category)}</span>
                  </div>
                  <span class="expense-amount">${money(item.amount)}</span>
                  <div class="expense-row-actions">
                    <button type="button" class="mini-btn" data-edit-expense="${escapeHtml(payday.id)}:${escapeHtml(item.id)}" title="Edit item" aria-label="Edit ${escapeHtml(item.name)}">✎</button>
                    <button type="button" class="mini-btn danger" data-del-expense="${escapeHtml(payday.id)}:${escapeHtml(item.id)}" title="Delete item" aria-label="Delete ${escapeHtml(item.name)}">×</button>
                  </div>
                </div>`;
            })
            .join('')
        : '<div class="expense-line no-expenses"><span>No expenses added</span><span>—</span></div>';

      return `
        <article class="payday-card">
          <header class="payday-card-head">
            <div>
              <p class="eyebrow">${escapeHtml(payday.source.toUpperCase())} · ${escapeHtml(formatShortDate(payday.date))}</p>
              <h3>${escapeHtml(payday.title || formatShortDate(payday.date))}</h3>
              ${payday.notes ? `<p class="payday-subnote">${escapeHtml(payday.notes)}</p>` : ''}
            </div>
            <div class="card-actions">
              <button class="icon-btn" data-edit-payday="${escapeHtml(payday.id)}" title="Edit payday" aria-label="Edit payday">✎</button>
              <button class="icon-btn danger" data-delete-payday="${escapeHtml(payday.id)}" title="Delete payday" aria-label="Delete payday">×</button>
            </div>
          </header>

          <div class="record-salary">
            <span>Income received</span>
            <strong>${money(payday.income)}</strong>
          </div>

          ${
            expenses.length
              ? `
            <div class="payday-progress">
              <span>${paidCount} of ${expenses.length} paid</span>
              <span>${unpaidCount > 0 ? `${money(planned - paidSum)} unpaid` : 'All settled'}</span>
            </div>
            <div class="payday-progress-bar">
              <div class="payday-progress-fill" style="width:${progressPct}%"></div>
            </div>`
              : ''
          }

          <div class="expense-table">
            <div class="expense-table-head"><span>PLANNED ITEMS</span><span>AMOUNT</span></div>
            ${itemsHtml}
            <div class="expense-total"><span>Total planned</span><strong>${money(planned)}</strong></div>
          </div>

          <button class="inline-add-expense" data-add-expense="${escapeHtml(payday.id)}" type="button">＋ Add expense</button>

          <div class="record-remaining ${remaining < 0 ? 'negative' : ''}">
            <span>${unpaidCount > 0 ? 'Left after all bills' : 'Left over'}</span>
            <strong>${money(remaining)}</strong>
          </div>
          ${
            unpaidCount > 0
              ? `<div class="payday-progress" style="margin-top:6px"><span>Cash before unpaid bills</span><strong>${money(cashNow)}</strong></div>`
              : ''
          }
        </article>`;
    })
    .join('');

  list.querySelectorAll('[data-delete-payday]').forEach(btn => {
    btn.onclick = () => {
      if (confirm('Delete this payday and all of its planned expenses?')) {
        state.paydays = state.paydays.filter(item => item.id !== btn.dataset.deletePayday);
        save();
      }
    };
  });

  list.querySelectorAll('[data-edit-payday]').forEach(btn => {
    btn.onclick = () => openSalaryDialog(btn.dataset.editPayday);
  });

  list.querySelectorAll('[data-add-expense]').forEach(btn => {
    btn.onclick = () => openExpenseDialog(btn.dataset.addExpense);
  });

  list.querySelectorAll('[data-toggle-paid]').forEach(checkbox => {
    checkbox.onchange = () => {
      const [paydayId, expenseId] = checkbox.dataset.togglePaid.split(':');
      const payday = state.paydays.find(p => p.id === paydayId);
      const expense = payday?.expenses.find(e => e.id === expenseId);
      if (expense) {
        expense.paid = checkbox.checked;
        save();
      }
    };
  });

  list.querySelectorAll('[data-edit-expense]').forEach(btn => {
    btn.onclick = () => {
      const [paydayId, expenseId] = btn.dataset.editExpense.split(':');
      openExpenseDialog(paydayId, expenseId);
    };
  });

  list.querySelectorAll('[data-del-expense]').forEach(btn => {
    btn.onclick = () => {
      const [paydayId, expenseId] = btn.dataset.delExpense.split(':');
      const payday = state.paydays.find(p => p.id === paydayId);
      if (!payday) return;
      payday.expenses = payday.expenses.filter(e => e.id !== expenseId);
      save();
    };
  });
}

function renderDailyTab() {
  const query = uiState.dailySearch.trim().toLowerCase();
  const periodTx = state.quickExpenses.filter(tx => inSelectedPeriod(tx.date));
  document.querySelector('#count-daily').textContent = periodTx.length;

  const filtered = periodTx
    .filter(tx => {
      if (uiState.dailyCategory !== 'all' && tx.category !== uiState.dailyCategory) return false;
      if (!query) return true;
      return `${tx.name} ${tx.category} ${tx.note} ${tx.date}`.toLowerCase().includes(query);
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const extraIn = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const dailyOut = filtered.filter(t => t.type !== 'income').reduce((s, t) => s + t.amount, 0);
  const dailyNet = extraIn - dailyOut;

  document.querySelector('#daily-summary-strip').innerHTML = `
    <div class="mini-stat in"><span>Extra income</span><strong>+${money(extraIn)}</strong></div>
    <div class="mini-stat out"><span>Daily spending</span><strong>−${money(dailyOut)}</strong></div>
    <div class="mini-stat"><span>Daily net</span><strong>${dailyNet >= 0 ? '+' : ''}${money(dailyNet)}</strong></div>
  `;

  const container = document.querySelector('#daily-list');
  if (!filtered.length) {
    container.innerHTML = `<div class="empty-state">${
      state.quickExpenses.length
        ? 'No transactions match your current period or filter.'
        : 'No daily expenses or extra income logged yet. Tap “Log expense / income” to record everyday spending.'
    }</div>`;
    return;
  }

  const grouped = new Map();
  filtered.forEach(tx => {
    if (!grouped.has(tx.date)) grouped.set(tx.date, []);
    grouped.get(tx.date).push(tx);
  });

  container.innerHTML = [...grouped.entries()]
    .map(([dateStr, items]) => {
      const dayNet = items.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0);
      const rowsHtml = items
        .map(
          tx => `
        <div class="daily-tx-row">
          <div>
            <div class="daily-tx-title">${escapeHtml(tx.name)}</div>
            <div class="daily-tx-meta">
              <span class="expense-cat-tag"><i class="cat-dot" style="background:${
                tx.type === 'income' ? 'var(--green)' : categoryColor(tx.category)
              }"></i>${escapeHtml(tx.type === 'income' ? 'Extra Income' : tx.category)}</span>
              ${tx.note ? `<span>· ${escapeHtml(tx.note)}</span>` : ''}
            </div>
          </div>
          <div class="tx-amount ${tx.type}">
            ${tx.type === 'income' ? '+' : '−'}${money(tx.amount)}
          </div>
          <div class="expense-row-actions">
            <button type="button" class="mini-btn" data-edit-tx="${escapeHtml(tx.id)}" aria-label="Edit transaction">✎</button>
            <button type="button" class="mini-btn danger" data-del-tx="${escapeHtml(tx.id)}" aria-label="Delete transaction">×</button>
          </div>
        </div>`
        )
        .join('');

      return `
        <div class="daily-day-group">
          <div class="daily-day-head">
            <span>${escapeHtml(formatShortDate(dateStr))}</span>
            <span>${dayNet >= 0 ? '+' : ''}${money(dayNet)}</span>
          </div>
          ${rowsHtml}
        </div>`;
    })
    .join('');

  container.querySelectorAll('[data-edit-tx]').forEach(btn => {
    btn.onclick = () => openQuickTxDialog(btn.dataset.editTx);
  });
  container.querySelectorAll('[data-del-tx]').forEach(btn => {
    btn.onclick = () => {
      state.quickExpenses = state.quickExpenses.filter(t => t.id !== btn.dataset.delTx);
      save();
    };
  });
}

function renderBreakdownTab() {
  const container = document.querySelector('#breakdown-content');
  const periodPaydays = state.paydays.filter(p => inSelectedPeriod(p.date));
  const periodTx = state.quickExpenses.filter(tx => inSelectedPeriod(tx.date));

  // Category totals combining payday planned expenses and daily spending
  const catTotals = new Map();
  periodPaydays.forEach(p => {
    p.expenses.forEach(e => {
      catTotals.set(e.category, (catTotals.get(e.category) || 0) + e.amount);
    });
  });
  periodTx
    .filter(tx => tx.type !== 'income')
    .forEach(tx => {
      catTotals.set(tx.category, (catTotals.get(tx.category) || 0) + tx.amount);
    });

  const sortedCats = [...catTotals.entries()]
    .filter(([, amt]) => amt > 0)
    .sort((a, b) => b[1] - a[1]);
  const totalOut = sortedCats.reduce((s, [, amt]) => s + amt, 0);

  const categoriesHtml = sortedCats.length
    ? `<div class="category-bars">${sortedCats
        .map(([cat, amt]) => {
          const pct = totalOut > 0 ? Math.round((amt / totalOut) * 100) : 0;
          return `
            <div class="cat-bar-row">
              <div class="cat-bar-top">
                <span class="cat-bar-label"><i class="cat-dot" style="background:${categoryColor(cat)}"></i>${escapeHtml(cat)}</span>
                <span><strong>${money(amt)}</strong> (${pct}%)</span>
              </div>
              <div class="cat-bar-track">
                <div class="cat-bar-fill" style="width:${pct}%;background:${categoryColor(cat)}"></div>
              </div>
            </div>`;
        })
        .join('')}</div>`
    : '<p class="hint" style="margin:0">No spending recorded for this period yet.</p>';

  // Monthly cashflow (last 6 months across all data)
  const monthMap = new Map();
  const addToMonth = (dateStr, inAmt, outAmt) => {
    if (!dateStr) return;
    const ym = dateStr.slice(0, 7);
    const cur = monthMap.get(ym) || { in: 0, out: 0 };
    cur.in += inAmt;
    cur.out += outAmt;
    monthMap.set(ym, cur);
  };
  state.paydays.forEach(p => addToMonth(p.date, p.income, paydayExpensesSum(p)));
  state.quickExpenses.forEach(tx =>
    addToMonth(tx.date, tx.type === 'income' ? tx.amount : 0, tx.type === 'income' ? 0 : tx.amount)
  );

  const recentMonths = [...monthMap.keys()].sort().slice(-6);
  const maxVal = Math.max(
    1,
    ...recentMonths.map(ym => Math.max(monthMap.get(ym).in, monthMap.get(ym).out))
  );

  const monthlyHtml = recentMonths.length
    ? `
      <div class="monthly-chart">
        ${recentMonths
          .map(ym => {
            const { in: mIn, out: mOut } = monthMap.get(ym);
            const inH = Math.round((mIn / maxVal) * 100);
            const outH = Math.round((mOut / maxVal) * 100);
            const shortLabel = parseLocalDate(`${ym}-15`).toLocaleDateString(undefined, {
              month: 'short'
            });
            return `
              <div class="month-col" title="${escapeHtml(formatMonthLabel(ym))}: In ${money(mIn)} / Out ${money(mOut)}">
                <div class="month-bars">
                  <div class="m-bar in" style="height:${inH}%"></div>
                  <div class="m-bar out" style="height:${outH}%"></div>
                </div>
                <span class="month-label">${escapeHtml(shortLabel)}</span>
              </div>`;
          })
          .join('')}
      </div>
      <div class="allocation-legend" style="margin-top:10px">
        <span class="legend-item"><i class="legend-dot" style="background:var(--green)"></i>Money in</span>
        <span class="legend-item"><i class="legend-dot" style="background:#c7836c"></i>Money out</span>
      </div>`
    : '<p class="hint" style="margin:0">Add paydays or daily logs to see monthly trends.</p>';

  // Unpaid bills checklist across all paydays
  const unpaidItems = [];
  state.paydays.forEach(p => {
    p.expenses.forEach(e => {
      if (e.paid === false) {
        unpaidItems.push({ payday: p, expense: e });
      }
    });
  });
  unpaidItems.sort((a, b) => b.payday.date.localeCompare(a.payday.date));

  const unpaidHtml = unpaidItems.length
    ? `<div class="unpaid-list">${unpaidItems
        .map(
          ({ payday, expense }) => `
        <label class="unpaid-item">
          <span style="display:flex;align-items:center;gap:8px;min-width:0">
            <input type="checkbox" class="expense-check" data-quick-pay="${escapeHtml(payday.id)}:${escapeHtml(expense.id)}">
            <span><strong>${escapeHtml(expense.name)}</strong> · <small style="color:var(--muted)">${escapeHtml(payday.title || formatShortDate(payday.date))}</small></span>
          </span>
          <strong>${money(expense.amount)}</strong>
        </label>`
        )
        .join('')}</div>`
    : '<p class="hint" style="margin:0">All planned payday bills are paid!</p>';

  container.innerHTML = `
    <div class="insight-card">
      <h3>Spending by category</h3>
      ${categoriesHtml}
    </div>
    <div class="insight-card">
      <h3>Monthly cashflow</h3>
      ${monthlyHtml}
    </div>
    <div class="insight-card full-span">
      <h3>Unpaid bills checklist (${unpaidItems.length})</h3>
      ${unpaidHtml}
    </div>
  `;

  container.querySelectorAll('[data-quick-pay]').forEach(checkbox => {
    checkbox.onchange = () => {
      const [paydayId, expenseId] = checkbox.dataset.quickPay.split(':');
      const payday = state.paydays.find(p => p.id === paydayId);
      const expense = payday?.expenses.find(e => e.id === expenseId);
      if (expense) {
        expense.paid = true;
        save();
      }
    };
  });
}

function renderGoalsTab() {
  const list = document.querySelector('#goals-list');
  document.querySelector('#count-goals').textContent = state.goals.length;

  if (!state.goals.length) {
    list.innerHTML =
      '<div class="empty-state">No savings goals yet. Create one for an emergency fund, gadget, or trip to track your progress.</div>';
    return;
  }

  list.innerHTML = state.goals
    .map(goal => {
      const pct = Math.min(100, Math.round((goal.saved / goal.target) * 100));
      const leftToGo = Math.max(0, goal.target - goal.saved);
      return `
        <article class="goal-card">
          <div class="goal-card-head">
            <div>
              <p class="eyebrow">${pct >= 100 ? 'GOAL REACHED' : 'SAVINGS GOAL'}</p>
              <h3>${escapeHtml(goal.name)}</h3>
            </div>
            <div class="card-actions">
              <button class="icon-btn" data-edit-goal="${escapeHtml(goal.id)}" title="Edit goal" aria-label="Edit goal">✎</button>
              <button class="icon-btn danger" data-del-goal="${escapeHtml(goal.id)}" title="Delete goal" aria-label="Delete goal">×</button>
            </div>
          </div>
          <div class="goal-amounts">
            <strong>${money(goal.saved)}</strong>
            <span>of ${money(goal.target)} (${pct}%)</span>
          </div>
          <div class="goal-bar-track">
            <div class="goal-bar-fill" style="width:${pct}%"></div>
          </div>
          <div class="goal-footer">
            <span>${
              leftToGo === 0
                ? 'Target achieved!'
                : `${money(leftToGo)} left${goal.deadline ? ` · Target ${escapeHtml(formatShortDate(goal.deadline))}` : ''}`
            }</span>
            <button type="button" class="secondary" data-adjust-goal="${escapeHtml(goal.id)}">＋ Add / Withdraw</button>
          </div>
        </article>`;
    })
    .join('');

  list.querySelectorAll('[data-edit-goal]').forEach(btn => {
    btn.onclick = () => openGoalDialog(btn.dataset.editGoal);
  });
  list.querySelectorAll('[data-del-goal]').forEach(btn => {
    btn.onclick = () => {
      if (confirm('Delete this savings goal?')) {
        state.goals = state.goals.filter(g => g.id !== btn.dataset.delGoal);
        save();
      }
    };
  });
  list.querySelectorAll('[data-adjust-goal]').forEach(btn => {
    btn.onclick = () => openGoalAdjustDialog(btn.dataset.adjustGoal);
  });
}

function renderTabs() {
  document.querySelectorAll('#main-tabs .tab').forEach(btn => {
    const isActive = btn.dataset.tab === uiState.activeTab;
    btn.classList.toggle('active', isActive);
    const panel = document.querySelector(`#tab-${btn.dataset.tab}`);
    if (panel) {
      panel.hidden = !isActive;
      panel.classList.toggle('active', isActive);
    }
  });
}

function render() {
  applyTheme(state.theme);
  document.querySelector('#currency-button').textContent =
    CURRENCY_LABELS[state.currency] || state.currency;
  renderPeriodControls();
  renderSummary();
  renderTabs();
  renderPaydaysTab();
  renderBankTab();
  renderDailyTab();
  renderBreakdownTab();
  renderGoalsTab();
}

// ---------- Bank Accounts ----------
const BANK_TYPE_LABELS = { withdraw: 'Withdraw', purchase: 'Online purchase', deposit: 'Deposit' };

function accountNet(accountId) {
  return state.bankTx
    .filter(t => t.accountId === accountId)
    .reduce((sum, t) => sum + (t.type === 'deposit' ? t.amount : -t.amount), 0);
}

function accountBalance(account) {
  return account.startBalance + accountNet(account.id);
}

function totalBankBalance() {
  return state.accounts.reduce((sum, a) => sum + accountBalance(a), 0);
}

function owedRemaining(tx) {
  return tx.putBack && tx.type !== 'deposit' ? Math.max(0, tx.amount - tx.returnedAmount) : 0;
}

function totalOwedBack(accountId = null) {
  return state.bankTx
    .filter(t => !accountId || t.accountId === accountId)
    .reduce((sum, t) => sum + owedRemaining(t), 0);
}

function accountName(accountId) {
  return state.accounts.find(a => a.id === accountId)?.name || 'Account';
}

function putBackMoney(txId) {
  const tx = state.bankTx.find(t => t.id === txId);
  if (!tx) return;
  const remaining = owedRemaining(tx);
  if (remaining <= 0) return;
  const input = prompt(
    `How much are you putting back into ${accountName(tx.accountId)} for "${tx.name}"?`,
    String(Math.round(remaining * 100) / 100)
  );
  if (input === null) return;
  const amount = Math.min(remaining, Number(input));
  if (!(amount > 0)) {
    alert('Please enter an amount greater than zero.');
    return;
  }
  tx.returnedAmount = Math.round((tx.returnedAmount + amount) * 100) / 100;
  state.bankTx.push({
    id: newId(),
    accountId: tx.accountId,
    type: 'deposit',
    date: todayYMD(),
    name: `Put back: ${tx.name}`,
    amount,
    note: '',
    category: 'Other',
    putBack: false,
    returnedAmount: 0,
    returnFor: tx.id,
    expenseId: ''
  });
  save();
}

function deleteBankTx(txId) {
  const tx = state.bankTx.find(t => t.id === txId);
  if (!tx) return;
  const linkedReturns = state.bankTx.filter(t => t.returnFor === tx.id);
  const message = linkedReturns.length
    ? 'Delete this transaction and its put-back deposits?'
    : 'Delete this bank transaction?';
  if (!confirm(message)) return;

  if (tx.returnFor) {
    const original = state.bankTx.find(t => t.id === tx.returnFor);
    if (original) original.returnedAmount = Math.max(0, original.returnedAmount - tx.amount);
  }
  if (tx.expenseId) {
    state.quickExpenses = state.quickExpenses.filter(e => e.id !== tx.expenseId);
  }
  const removeIds = new Set([tx.id, ...linkedReturns.map(t => t.id)]);
  state.bankTx = state.bankTx.filter(t => !removeIds.has(t.id));
  save();
}

function renderBankTab() {
  document.querySelector('#count-bank').textContent = state.accounts.length;

  const total = totalBankBalance();
  const owed = totalOwedBack();
  document.querySelector('#bank-summary-strip').innerHTML = `
    <div class="mini-stat in"><span>Total in banks</span><strong>${money(total)}</strong></div>
    <div class="mini-stat ${owed > 0 ? 'out' : ''}"><span>To put back</span><strong>${money(owed)}</strong></div>
    <div class="mini-stat"><span>Balance once put back</span><strong>${money(total + owed)}</strong></div>
  `;

  const list = document.querySelector('#accounts-list');
  if (!state.accounts.length) {
    list.innerHTML =
      '<div class="empty-state">No bank accounts yet. Tap “Add account” and enter your current balance (e.g. BDO, BPI, GCash, Maya).</div>';
  } else {
    list.innerHTML = state.accounts
      .map(account => {
        const balance = accountBalance(account);
        const accountOwed = totalOwedBack(account.id);
        const txCount = state.bankTx.filter(t => t.accountId === account.id).length;
        return `
          <article class="account-card">
            <div class="account-card-head">
              <div>
                <p class="eyebrow">BANK ACCOUNT</p>
                <h3>${escapeHtml(account.name)}</h3>
              </div>
              <div class="card-actions">
                <button class="icon-btn" data-edit-account="${escapeHtml(account.id)}" title="Edit account" aria-label="Edit account">✎</button>
                <button class="icon-btn danger" data-del-account="${escapeHtml(account.id)}" title="Delete account" aria-label="Delete account">×</button>
              </div>
            </div>
            <div class="account-balance ${balance < 0 ? 'negative' : ''}">${money(balance)}</div>
            <div class="account-meta">
              <span>${txCount} ${txCount === 1 ? 'transaction' : 'transactions'}</span>
              ${accountOwed > 0 ? `<span class="owed">${money(accountOwed)} to put back</span>` : '<span>Nothing to put back</span>'}
            </div>
            <div class="account-actions">
              <button type="button" class="secondary" data-account-tx="${escapeHtml(account.id)}:withdraw">− Withdraw</button>
              <button type="button" class="secondary" data-account-tx="${escapeHtml(account.id)}:purchase">− Purchase</button>
              <button type="button" class="secondary" data-account-tx="${escapeHtml(account.id)}:deposit">＋ Deposit</button>
            </div>
          </article>`;
      })
      .join('');
  }

  // Money that needs to be put back
  const owedItems = state.bankTx
    .filter(t => owedRemaining(t) > 0)
    .sort((a, b) => a.date.localeCompare(b.date));
  document.querySelector('#putback-section').innerHTML = owedItems.length
    ? `<div class="putback-card">
        <h3>Needs to be put back (${money(owed)})</h3>
        ${owedItems
          .map(
            t => `
          <div class="putback-item">
            <div>
              <strong>${escapeHtml(t.name)}</strong>
              <small>${escapeHtml(BANK_TYPE_LABELS[t.type])} · ${escapeHtml(accountName(t.accountId))} · ${escapeHtml(formatShortDate(t.date))}${
                t.returnedAmount > 0 ? ` · ${money(t.returnedAmount)} of ${money(t.amount)} returned` : ''
              }</small>
            </div>
            <strong>${money(owedRemaining(t))}</strong>
            <button type="button" class="primary" style="padding:7px 10px;font-size:10px" data-put-back="${escapeHtml(t.id)}">Put back</button>
          </div>`
          )
          .join('')}
      </div>`
    : '';

  // Account filter
  const filterSelect = document.querySelector('#bank-account-filter');
  const previous = filterSelect.value || 'all';
  filterSelect.innerHTML =
    '<option value="all">All accounts</option>' +
    state.accounts.map(a => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.name)}</option>`).join('');
  filterSelect.value = state.accounts.some(a => a.id === previous) ? previous : 'all';

  const txList = document.querySelector('#bank-tx-list');
  const filtered = state.bankTx
    .filter(t => filterSelect.value === 'all' || t.accountId === filterSelect.value)
    .sort((a, b) => b.date.localeCompare(a.date));

  if (!filtered.length) {
    txList.innerHTML = `<div class="empty-state">${
      state.accounts.length
        ? 'No bank transactions yet. Withdrawals and online purchases will deduct from your balance.'
        : 'Add a bank account first to start tracking withdrawals and purchases.'
    }</div>`;
  } else {
    const grouped = new Map();
    filtered.forEach(t => {
      if (!grouped.has(t.date)) grouped.set(t.date, []);
      grouped.get(t.date).push(t);
    });
    txList.innerHTML = [...grouped.entries()]
      .map(([dateStr, items]) => {
        const dayNet = items.reduce((s, t) => s + (t.type === 'deposit' ? t.amount : -t.amount), 0);
        return `
          <div class="daily-day-group">
            <div class="daily-day-head">
              <span>${escapeHtml(formatShortDate(dateStr))}</span>
              <span>${dayNet >= 0 ? '+' : ''}${money(dayNet)}</span>
            </div>
            ${items
              .map(t => {
                const isIn = t.type === 'deposit';
                const remaining = owedRemaining(t);
                const badge = t.putBack && !isIn
                  ? remaining > 0
                    ? `<span class="status-badge owed">To put back ${money(remaining)}</span>`
                    : '<span class="status-badge returned">Put back ✓</span>'
                  : '';
                return `
                  <div class="daily-tx-row">
                    <div>
                      <div class="daily-tx-title">${escapeHtml(t.name)}</div>
                      <div class="daily-tx-meta">
                        <span>${escapeHtml(BANK_TYPE_LABELS[t.type])} · ${escapeHtml(accountName(t.accountId))}</span>
                        ${badge}
                        ${t.note ? `<span>· ${escapeHtml(t.note)}</span>` : ''}
                      </div>
                    </div>
                    <div class="tx-amount ${isIn ? 'income' : 'expense'}">${isIn ? '+' : '−'}${money(t.amount)}</div>
                    <div class="expense-row-actions">
                      ${t.returnFor ? '' : `<button type="button" class="mini-btn" data-edit-bank-tx="${escapeHtml(t.id)}" aria-label="Edit transaction">✎</button>`}
                      <button type="button" class="mini-btn danger" data-del-bank-tx="${escapeHtml(t.id)}" aria-label="Delete transaction">×</button>
                    </div>
                  </div>`;
              })
              .join('')}
          </div>`;
      })
      .join('');
  }

  const panel = document.querySelector('#tab-bank');
  panel.querySelectorAll('[data-edit-account]').forEach(btn => {
    btn.onclick = () => openAccountDialog(btn.dataset.editAccount);
  });
  panel.querySelectorAll('[data-del-account]').forEach(btn => {
    btn.onclick = () => {
      if (confirm('Delete this account and all of its bank transactions?')) {
        const id = btn.dataset.delAccount;
        const linkedExpenseIds = new Set(
          state.bankTx.filter(t => t.accountId === id && t.expenseId).map(t => t.expenseId)
        );
        state.quickExpenses = state.quickExpenses.filter(e => !linkedExpenseIds.has(e.id));
        state.bankTx = state.bankTx.filter(t => t.accountId !== id);
        state.accounts = state.accounts.filter(a => a.id !== id);
        save();
      }
    };
  });
  panel.querySelectorAll('[data-account-tx]').forEach(btn => {
    btn.onclick = () => {
      const [accountId, type] = btn.dataset.accountTx.split(':');
      openBankTxDialog(null, { accountId, type });
    };
  });
  panel.querySelectorAll('[data-put-back]').forEach(btn => {
    btn.onclick = () => putBackMoney(btn.dataset.putBack);
  });
  panel.querySelectorAll('[data-edit-bank-tx]').forEach(btn => {
    btn.onclick = () => openBankTxDialog(btn.dataset.editBankTx);
  });
  panel.querySelectorAll('[data-del-bank-tx]').forEach(btn => {
    btn.onclick = () => deleteBankTx(btn.dataset.delBankTx);
  });
}

// ---------- Bank Account Dialog ----------
const accountDialog = document.querySelector('#account-dialog');
const accountForm = document.querySelector('#account-form');
let editingAccountId = null;

function openAccountDialog(accountId = null) {
  editingAccountId = accountId;
  accountForm.reset();
  const existing = accountId ? state.accounts.find(a => a.id === accountId) : null;
  if (existing) {
    document.querySelector('#account-dialog-eyebrow').textContent = 'EDIT ACCOUNT';
    document.querySelector('#account-dialog-title').textContent = 'Update account';
    document.querySelector('#account-balance-hint').textContent =
      'Adjust this if your real bank balance is different (e.g. interest or fees).';
    accountForm.elements.name.value = existing.name;
    accountForm.elements.balance.value = Math.round(accountBalance(existing) * 100) / 100;
  } else {
    document.querySelector('#account-dialog-eyebrow').textContent = 'BANK ACCOUNT';
    document.querySelector('#account-dialog-title').textContent = 'Add an account';
    document.querySelector('#account-balance-hint').textContent =
      'Enter how much is in this account right now.';
  }
  accountDialog.showModal();
}

accountForm.onsubmit = event => {
  event.preventDefault();
  const form = new FormData(accountForm);
  const name = String(form.get('name')).trim();
  const currentBalance = Number(form.get('balance')) || 0;

  if (editingAccountId) {
    const account = state.accounts.find(a => a.id === editingAccountId);
    if (account) {
      account.name = name;
      account.startBalance = currentBalance - accountNet(account.id);
    }
  } else {
    state.accounts.push({ id: newId(), name, startBalance: currentBalance });
    uiState.activeTab = 'bank';
  }
  accountDialog.close();
  save();
};

document.querySelector('#add-account-btn').onclick = () => openAccountDialog();

// ---------- Bank Transaction Dialog ----------
const bankTxDialog = document.querySelector('#bank-tx-dialog');
const bankTxForm = document.querySelector('#bank-tx-form');
let editingBankTxId = null;

function syncBankTxFields() {
  const type = bankTxForm.elements.bankType.value;
  const isDeposit = type === 'deposit';
  document.querySelector('#bank-deduct-options').style.display = isDeposit ? 'none' : '';
  document.querySelector('#bank-category-wrap').style.display =
    !isDeposit && bankTxForm.elements.logExpense.checked ? '' : 'none';

  const account = state.accounts.find(a => a.id === bankTxForm.elements.accountId.value);
  const hint = document.querySelector('#bank-tx-balance-hint');
  if (account) {
    let balance = accountBalance(account);
    if (editingBankTxId) {
      const existing = state.bankTx.find(t => t.id === editingBankTxId);
      if (existing && existing.accountId === account.id) {
        balance -= existing.type === 'deposit' ? existing.amount : -existing.amount;
      }
    }
    const amount = Number(bankTxForm.elements.amount.value) || 0;
    const after = isDeposit ? balance + amount : balance - amount;
    hint.innerHTML = `${escapeHtml(account.name)} balance: <strong>${money(balance)}</strong> → after: <strong style="color:${
      after < 0 ? 'var(--danger)' : 'var(--green-text)'
    }">${money(after)}</strong>`;
  } else {
    hint.textContent = '';
  }
}

function openBankTxDialog(txId = null, preset = {}) {
  if (!state.accounts.length) {
    uiState.activeTab = 'bank';
    renderTabs();
    openAccountDialog();
    return;
  }
  editingBankTxId = txId;
  bankTxForm.reset();
  document.querySelector('#bank-tx-account').innerHTML = state.accounts
    .map(a => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.name)} (${money(accountBalance(a))})</option>`)
    .join('');

  const existing = txId ? state.bankTx.find(t => t.id === txId) : null;
  if (existing) {
    document.querySelector('#bank-tx-eyebrow').textContent = 'EDIT BANK TRANSACTION';
    document.querySelector('#bank-tx-title').textContent = 'Update transaction';
    document.querySelector('#save-bank-tx-btn').textContent = 'Save changes';
    bankTxForm.elements.bankType.value = existing.type;
    bankTxForm.elements.accountId.value = existing.accountId;
    bankTxForm.elements.amount.value = existing.amount;
    bankTxForm.elements.date.value = existing.date;
    bankTxForm.elements.name.value = existing.name;
    bankTxForm.elements.note.value = existing.note || '';
    bankTxForm.elements.putBack.checked = existing.putBack;
    bankTxForm.elements.logExpense.checked = Boolean(existing.expenseId);
    bankTxForm.elements.category.value = existing.category || 'Other';
  } else {
    document.querySelector('#bank-tx-eyebrow').textContent = 'BANK TRANSACTION';
    document.querySelector('#bank-tx-title').textContent = 'Withdraw, purchase, or deposit';
    document.querySelector('#save-bank-tx-btn').textContent = 'Save transaction';
    bankTxForm.elements.bankType.value = preset.type || 'withdraw';
    bankTxForm.elements.accountId.value = preset.accountId || state.accounts[0].id;
    bankTxForm.elements.date.value = todayYMD();
    bankTxForm.elements.category.value = 'Shopping & Wants';
  }
  syncBankTxFields();
  bankTxDialog.showModal();
}

bankTxForm.addEventListener('input', syncBankTxFields);
bankTxForm.addEventListener('change', syncBankTxFields);

bankTxForm.onsubmit = event => {
  event.preventDefault();
  const form = new FormData(bankTxForm);
  const type = form.get('bankType');
  const isDeposit = type === 'deposit';
  const amount = Number(form.get('amount'));
  const existing = editingBankTxId ? state.bankTx.find(t => t.id === editingBankTxId) : null;

  const entry = {
    id: existing?.id || newId(),
    accountId: form.get('accountId'),
    type,
    date: form.get('date'),
    name: String(form.get('name')).trim(),
    amount,
    note: String(form.get('note') || '').trim(),
    category: form.get('category') || 'Other',
    putBack: !isDeposit && bankTxForm.elements.putBack.checked,
    returnedAmount: existing ? Math.min(existing.returnedAmount, amount) : 0,
    returnFor: existing?.returnFor || '',
    expenseId: existing?.expenseId || ''
  };

  // Keep linked Daily log expense in sync
  const wantsExpense = !isDeposit && bankTxForm.elements.logExpense.checked;
  if (wantsExpense) {
    const expenseData = {
      date: entry.date,
      name: entry.name,
      amount: entry.amount,
      type: 'expense',
      category: entry.category,
      note: `From ${accountName(entry.accountId)}`
    };
    const linked = entry.expenseId ? state.quickExpenses.find(e => e.id === entry.expenseId) : null;
    if (linked) {
      Object.assign(linked, expenseData);
    } else {
      entry.expenseId = newId();
      state.quickExpenses.push({ id: entry.expenseId, ...expenseData });
    }
  } else if (entry.expenseId) {
    state.quickExpenses = state.quickExpenses.filter(e => e.id !== entry.expenseId);
    entry.expenseId = '';
  }

  if (existing) {
    const idx = state.bankTx.findIndex(t => t.id === existing.id);
    state.bankTx[idx] = entry;
  } else {
    state.bankTx.push(entry);
    uiState.activeTab = 'bank';
  }
  bankTxDialog.close();
  save();
};

document.querySelector('#add-bank-tx-btn').onclick = () => openBankTxDialog();
document.querySelector('#add-bank-tx-quick').onclick = () => openBankTxDialog();
document.querySelector('#bank-account-filter').onchange = () => renderBankTab();

// ---------- Salary (Add / Edit Payday) Dialog ----------
const salaryDialog = document.querySelector('#salary-dialog');
const salaryForm = document.querySelector('#salary-form');
const expenseFields = document.querySelector('#expense-fields');
const copyPrevBtn = document.querySelector('#copy-prev-expenses');
let editingPaydayId = null;

function addExpenseRow(data = {}) {
  const row = document.createElement('div');
  row.className = 'expense-input-row';
  const catOptions = CATEGORIES.map(
    c =>
      `<option value="${escapeHtml(c.id)}" ${
        (data.category || 'Bills & Utilities') === c.id ? 'selected' : ''
      }>${escapeHtml(c.id)}</option>`
  ).join('');
  const isPaid = typeof data.paid === 'boolean' ? data.paid : true;

  row.innerHTML = `
    <input name="expense-name" maxlength="40" placeholder="e.g. Rent, food, savings" aria-label="Expense name" value="${escapeHtml(data.name || '')}">
    <select name="expense-category" aria-label="Expense category">${catOptions}</select>
    <input name="expense-amount" type="number" min="0.01" step="0.01" placeholder="Amount" aria-label="Expense amount" value="${data.amount ? escapeHtml(data.amount) : ''}">
    <label class="row-paid-wrap" title="Mark as already paid">
      <input type="checkbox" name="expense-paid" ${isPaid ? 'checked' : ''}>Paid
    </label>
    <button type="button" class="remove-expense" aria-label="Remove expense">×</button>
  `;
  row.dataset.expenseId = data.id || newId();
  row.querySelector('.remove-expense').onclick = () => {
    row.remove();
    updateFormTotal();
  };
  row.querySelectorAll('input').forEach(el => el.addEventListener('input', updateFormTotal));
  expenseFields.append(row);
}

function updateFormTotal() {
  const total = [...expenseFields.querySelectorAll('[name="expense-amount"]')].reduce(
    (sum, field) => sum + (Number(field.value) || 0),
    0
  );
  const salaryVal = Number(salaryForm.elements.salary.value) || 0;
  const left = salaryVal - total;
  document.querySelector('#form-total').innerHTML = `
    <span>Total planned: <strong>${money(total)}</strong></span>
    <span>Left: <strong style="color:${left < 0 ? 'var(--danger)' : 'var(--green-text)'}">${money(left)}</strong></span>
  `;
}

function openSalaryDialog(paydayId = null) {
  editingPaydayId = paydayId;
  salaryForm.reset();
  expenseFields.innerHTML = '';

  const existing = paydayId ? state.paydays.find(p => p.id === paydayId) : null;
  if (existing) {
    document.querySelector('#salary-dialog-eyebrow').textContent = 'EDIT PAYDAY';
    document.querySelector('#salary-dialog-title').textContent = 'Update payday';
    document.querySelector('#save-salary-btn').textContent = 'Save changes';
    copyPrevBtn.hidden = true;

    salaryForm.elements.date.value = existing.date;
    salaryForm.elements.source.value = existing.source || 'Salary';
    salaryForm.elements.title.value = existing.title || '';
    salaryForm.elements.salary.value = existing.income;
    salaryForm.elements.notes.value = existing.notes || '';
    if (existing.expenses.length) {
      existing.expenses.forEach(e => addExpenseRow(e));
    } else {
      addExpenseRow({ paid: false });
    }
  } else {
    document.querySelector('#salary-dialog-eyebrow').textContent = 'NEW PAYDAY';
    document.querySelector('#salary-dialog-title').textContent = 'Add your salary';
    document.querySelector('#save-salary-btn').textContent = 'Save payday';
    salaryForm.elements.date.value = todayYMD();
    salaryForm.elements.source.value = 'Salary';

    const hasPrevWithExpenses = state.paydays.some(p => p.expenses.length > 0);
    copyPrevBtn.hidden = !hasPrevWithExpenses;
    addExpenseRow({ paid: false });
  }

  updateFormTotal();
  salaryDialog.showModal();
}

copyPrevBtn.onclick = () => {
  const sorted = [...state.paydays]
    .filter(p => p.expenses.length > 0)
    .sort((a, b) => b.date.localeCompare(a.date));
  if (!sorted.length) return;
  expenseFields.innerHTML = '';
  sorted[0].expenses.forEach(e =>
    addExpenseRow({
      name: e.name,
      amount: e.amount,
      category: e.category,
      paid: false
    })
  );
  updateFormTotal();
};

document.querySelector('#add-salary').onclick = () => openSalaryDialog();
document.querySelector('#add-expense').onclick = () => addExpenseRow({ paid: false });
salaryForm.addEventListener('input', updateFormTotal);

salaryForm.onsubmit = event => {
  event.preventDefault();
  const form = new FormData(salaryForm);
  const expenses = [...expenseFields.querySelectorAll('.expense-input-row')]
    .map(row => ({
      id: row.dataset.expenseId || newId(),
      name: row.querySelector('[name="expense-name"]').value.trim(),
      category: row.querySelector('[name="expense-category"]').value,
      amount: Number(row.querySelector('[name="expense-amount"]').value),
      paid: row.querySelector('[name="expense-paid"]').checked
    }))
    .filter(item => item.name && item.amount > 0);

  const payload = {
    id: editingPaydayId || newId(),
    date: form.get('date'),
    source: form.get('source') || 'Salary',
    title: String(form.get('title') || '').trim(),
    income: Number(form.get('salary')),
    notes: String(form.get('notes') || '').trim(),
    expenses
  };

  if (editingPaydayId) {
    const idx = state.paydays.findIndex(p => p.id === editingPaydayId);
    if (idx !== -1) state.paydays[idx] = payload;
  } else {
    state.paydays.push(payload);
  }

  salaryDialog.close();
  save();
};

// ---------- Single Payday Expense (Add / Edit) Dialog ----------
const addExpenseDialog = document.querySelector('#add-expense-dialog');
const addExpenseForm = document.querySelector('#add-expense-form');
let selectedPaydayId = null;
let editingExpenseId = null;

function openExpenseDialog(paydayId, expenseId = null) {
  selectedPaydayId = paydayId;
  editingExpenseId = expenseId;
  addExpenseForm.reset();

  const payday = state.paydays.find(item => item.id === paydayId);
  if (!payday) return;
  document.querySelector('#expense-payday-date').textContent = `${
    payday.title || formatShortDate(payday.date)
  } (${formatShortDate(payday.date)})`;

  const existing = expenseId ? payday.expenses.find(e => e.id === expenseId) : null;
  if (existing) {
    document.querySelector('#expense-dialog-eyebrow').textContent = 'EDIT PAYDAY ITEM';
    document.querySelector('#expense-dialog-title').textContent = 'Update expense';
    document.querySelector('#save-expense-btn').textContent = 'Save changes';
    addExpenseForm.elements.name.value = existing.name;
    addExpenseForm.elements.amount.value = existing.amount;
    addExpenseForm.elements.category.value = existing.category || 'Other';
    addExpenseForm.elements.paid.checked = existing.paid !== false;
  } else {
    document.querySelector('#expense-dialog-eyebrow').textContent = 'PAYDAY ITEM';
    document.querySelector('#expense-dialog-title').textContent = 'Add an expense';
    document.querySelector('#save-expense-btn').textContent = 'Add expense';
    addExpenseForm.elements.category.value = 'Bills & Utilities';
    addExpenseForm.elements.paid.checked = true;
  }

  addExpenseDialog.showModal();
}

addExpenseForm.onsubmit = event => {
  event.preventDefault();
  const form = new FormData(addExpenseForm);
  const payday = state.paydays.find(item => item.id === selectedPaydayId);
  if (!payday) return;

  const entry = {
    id: editingExpenseId || newId(),
    name: String(form.get('name')).trim(),
    amount: Number(form.get('amount')),
    category: form.get('category') || 'Other',
    paid: addExpenseForm.elements.paid.checked
  };

  if (editingExpenseId) {
    const idx = payday.expenses.findIndex(e => e.id === editingExpenseId);
    if (idx !== -1) payday.expenses[idx] = entry;
  } else {
    payday.expenses.push(entry);
  }

  addExpenseDialog.close();
  save();
};

// ---------- Quick Daily Transaction Dialog ----------
const quickTxDialog = document.querySelector('#quick-tx-dialog');
const quickTxForm = document.querySelector('#quick-tx-form');
let editingQuickTxId = null;

function syncQuickTxFieldsVisibility() {
  const type = quickTxForm.elements.txType.value;
  const catWrap = document.querySelector('#quick-tx-category-wrap');
  const paydaySelect = document.querySelector('#quick-tx-payday');
  if (type === 'income') {
    catWrap.style.display = 'none';
    paydaySelect.value = '';
  } else {
    catWrap.style.display = '';
  }
}

function openQuickTxDialog(txId = null) {
  editingQuickTxId = txId;
  quickTxForm.reset();

  const paydaySelect = document.querySelector('#quick-tx-payday');
  const sortedPaydays = [...state.paydays].sort((a, b) => b.date.localeCompare(a.date));
  paydaySelect.innerHTML =
    '<option value="">Daily log (standalone)</option>' +
    sortedPaydays
      .map(
        p =>
          `<option value="${escapeHtml(p.id)}">${escapeHtml(
            `${p.title || formatShortDate(p.date)} (${money(p.income)})`
          )}</option>`
      )
      .join('');

  const existing = txId ? state.quickExpenses.find(t => t.id === txId) : null;
  if (existing) {
    document.querySelector('#quick-tx-eyebrow').textContent = 'EDIT TRANSACTION';
    document.querySelector('#quick-tx-title').textContent = 'Update entry';
    document.querySelector('#save-quick-tx-btn').textContent = 'Save changes';
    quickTxForm.elements.txType.value = existing.type;
    quickTxForm.elements.date.value = existing.date;
    quickTxForm.elements.amount.value = existing.amount;
    quickTxForm.elements.name.value = existing.name;
    quickTxForm.elements.category.value = existing.category || 'Food & Groceries';
    quickTxForm.elements.note.value = existing.note || '';
    paydaySelect.disabled = true;
  } else {
    document.querySelector('#quick-tx-eyebrow').textContent = 'DAILY TRANSACTION';
    document.querySelector('#quick-tx-title').textContent = 'Log expense or income';
    document.querySelector('#save-quick-tx-btn').textContent = 'Save transaction';
    quickTxForm.elements.txType.value = 'expense';
    quickTxForm.elements.date.value = todayYMD();
    quickTxForm.elements.category.value = 'Food & Groceries';
    paydaySelect.disabled = false;
  }

  syncQuickTxFieldsVisibility();
  quickTxDialog.showModal();
}

document.querySelector('#add-quick-tx').onclick = () => openQuickTxDialog();
quickTxForm.querySelectorAll('[name="txType"]').forEach(radio => {
  radio.onchange = syncQuickTxFieldsVisibility;
});

quickTxForm.onsubmit = event => {
  event.preventDefault();
  const form = new FormData(quickTxForm);
  const type = form.get('txType') === 'income' ? 'income' : 'expense';
  const attachPaydayId = form.get('attachPayday');
  const name = String(form.get('name')).trim();
  const amount = Number(form.get('amount'));
  const category = type === 'income' ? 'Other' : form.get('category') || 'Other';

  if (!editingQuickTxId && type === 'expense' && attachPaydayId) {
    const payday = state.paydays.find(p => p.id === attachPaydayId);
    if (payday) {
      payday.expenses.push({
        id: newId(),
        name,
        amount,
        category,
        paid: true
      });
      quickTxDialog.close();
      save();
      return;
    }
  }

  const entry = {
    id: editingQuickTxId || newId(),
    type,
    date: form.get('date'),
    amount,
    name,
    category,
    note: String(form.get('note') || '').trim()
  };

  if (editingQuickTxId) {
    const idx = state.quickExpenses.findIndex(t => t.id === editingQuickTxId);
    if (idx !== -1) state.quickExpenses[idx] = entry;
  } else {
    state.quickExpenses.push(entry);
    uiState.activeTab = 'daily';
  }

  quickTxDialog.close();
  save();
};

// ---------- Savings Goals Dialogs ----------
const goalDialog = document.querySelector('#goal-dialog');
const goalForm = document.querySelector('#goal-form');
let editingGoalId = null;

function openGoalDialog(goalId = null) {
  editingGoalId = goalId;
  goalForm.reset();
  const existing = goalId ? state.goals.find(g => g.id === goalId) : null;
  if (existing) {
    document.querySelector('#goal-dialog-eyebrow').textContent = 'EDIT GOAL';
    document.querySelector('#goal-dialog-title').textContent = 'Update savings goal';
    goalForm.elements.name.value = existing.name;
    goalForm.elements.target.value = existing.target;
    goalForm.elements.saved.value = existing.saved;
    goalForm.elements.deadline.value = existing.deadline || '';
  } else {
    document.querySelector('#goal-dialog-eyebrow').textContent = 'SAVINGS GOAL';
    document.querySelector('#goal-dialog-title').textContent = 'Create a goal';
    goalForm.elements.saved.value = 0;
  }
  goalDialog.showModal();
}

document.querySelector('#add-goal-btn').onclick = () => openGoalDialog();
document.querySelector('#add-goal-quick').onclick = () => openGoalDialog();

goalForm.onsubmit = event => {
  event.preventDefault();
  const form = new FormData(goalForm);
  const entry = {
    id: editingGoalId || newId(),
    name: String(form.get('name')).trim(),
    target: Math.max(0.01, Number(form.get('target'))),
    saved: Math.max(0, Number(form.get('saved')) || 0),
    deadline: String(form.get('deadline') || '')
  };

  if (editingGoalId) {
    const idx = state.goals.findIndex(g => g.id === editingGoalId);
    if (idx !== -1) state.goals[idx] = entry;
  } else {
    state.goals.push(entry);
    uiState.activeTab = 'goals';
  }

  goalDialog.close();
  save();
};

const goalAdjustDialog = document.querySelector('#goal-adjust-dialog');
const goalAdjustForm = document.querySelector('#goal-adjust-form');
let adjustingGoalId = null;

function openGoalAdjustDialog(goalId) {
  adjustingGoalId = goalId;
  goalAdjustForm.reset();
  const goal = state.goals.find(g => g.id === goalId);
  if (!goal) return;
  document.querySelector('#goal-adjust-title').textContent = goal.name;
  document.querySelector('#goal-adjust-hint').textContent = `Current saved: ${money(
    goal.saved
  )} of ${money(goal.target)}`;
  goalAdjustForm.elements.adjustType.value = 'deposit';
  goalAdjustForm.elements.logTransaction.checked = true;
  goalAdjustDialog.showModal();
}

goalAdjustForm.onsubmit = event => {
  event.preventDefault();
  const goal = state.goals.find(g => g.id === adjustingGoalId);
  if (!goal) return;
  const form = new FormData(goalAdjustForm);
  const amount = Math.max(0.01, Number(form.get('amount')));
  const isWithdraw = form.get('adjustType') === 'withdraw';

  goal.saved = isWithdraw ? Math.max(0, goal.saved - amount) : goal.saved + amount;

  if (goalAdjustForm.elements.logTransaction.checked) {
    state.quickExpenses.push({
      id: newId(),
      date: todayYMD(),
      name: `${isWithdraw ? 'Withdrew from' : 'Saved for'} ${goal.name}`,
      amount,
      type: isWithdraw ? 'income' : 'expense',
      category: 'Savings',
      note: 'Goal update'
    });
  }

  goalAdjustDialog.close();
  save();
};

// ---------- Currency & Backup Dialogs ----------
const currencyDialog = document.querySelector('#currency-dialog');
const currencyForm = document.querySelector('#currency-form');
document.querySelector('#currency-button').onclick = () => {
  currencyForm.elements.currency.value = state.currency;
  currencyDialog.showModal();
};
currencyForm.onsubmit = event => {
  event.preventDefault();
  state.currency = new FormData(currencyForm).get('currency');
  currencyDialog.close();
  save();
};

const backupDialog = document.querySelector('#backup-dialog');
document.querySelector('#backup-button').onclick = () => backupDialog.showModal();

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function csvCell(value) {
  const str = String(value ?? '');
  return `"${str.replace(/"/g, '""')}"`;
}

document.querySelector('#export-json-btn').onclick = () => {
  downloadFile(
    `payday-backup-${todayYMD()}.json`,
    JSON.stringify(state, null, 2),
    'application/json'
  );
};

document.querySelector('#export-csv-btn').onclick = () => {
  const rows = [
    ['Record Type', 'Date', 'Group / Title', 'Item', 'Category', 'Direction', 'Status', 'Amount', 'Notes']
  ];
  state.paydays
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))
    .forEach(p => {
      rows.push([
        'Payday',
        p.date,
        p.title || 'Payday',
        p.source,
        'Income',
        'In',
        'Received',
        p.income,
        p.notes || ''
      ]);
      p.expenses.forEach(e => {
        rows.push([
          'Payday Bill',
          p.date,
          p.title || p.date,
          e.name,
          e.category,
          'Out',
          e.paid === false ? 'Unpaid' : 'Paid',
          e.amount,
          ''
        ]);
      });
    });

  state.quickExpenses
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))
    .forEach(tx => {
      rows.push([
        'Daily Log',
        tx.date,
        'Daily',
        tx.name,
        tx.type === 'income' ? 'Extra Income' : tx.category,
        tx.type === 'income' ? 'In' : 'Out',
        'Completed',
        tx.amount,
        tx.note || ''
      ]);
    });

  const csv = rows.map(r => r.map(csvCell).join(',')).join('\n');
  downloadFile(`payday-records-${todayYMD()}.csv`, csv, 'text/csv;charset=utf-8');
};

document.querySelector('#import-json-input').onchange = async event => {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const normalized = normalizeState(parsed);
    if (
      confirm(
        `Restore ${normalized.paydays.length} paydays, ${normalized.quickExpenses.length} daily entries, and ${normalized.goals.length} goals? This replaces your current data.`
      )
    ) {
      state = normalized;
      backupDialog.close();
      save();
    }
  } catch {
    alert('Could not read that JSON file. Please pick a valid Payday backup.');
  } finally {
    event.target.value = '';
  }
};

document.querySelector('#clear-all-btn').onclick = () => {
  if (confirm('Delete ALL paydays, daily logs, and savings goals on this device?')) {
    state = normalizeState({ currency: state.currency, theme: state.theme });
    backupDialog.close();
    save();
  }
};

// ---------- Theme Customizer Dialog ----------
const themeDialog = document.querySelector('#theme-dialog');
const themeForm = document.querySelector('#theme-form');
const themePresetsEl = document.querySelector('#theme-presets');
const themeColorPicker = document.querySelector('#theme-color-picker');
const themeColorHex = document.querySelector('#theme-color-hex');

function renderThemePresets() {
  const currentColor = normalizeHex(state.theme?.color);
  themePresetsEl.innerHTML = THEME_PRESETS.map(
    p => `
      <button type="button" class="theme-preset-btn ${currentColor === p.color ? 'active' : ''}" data-preset-color="${p.color}">
        <span class="theme-preset-circle" style="background:${p.color}"></span>
        <span>${escapeHtml(p.name)}</span>
      </button>`
  ).join('');

  themePresetsEl.querySelectorAll('[data-preset-color]').forEach(btn => {
    btn.onclick = () => {
      const color = btn.dataset.presetColor;
      state.theme.color = color;
      themeColorPicker.value = color;
      themeColorHex.value = color;
      applyTheme(state.theme);
      renderThemePresets();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    };
  });
}

document.querySelector('#theme-button').onclick = () => {
  const color = normalizeHex(state.theme?.color);
  themeColorPicker.value = color;
  themeColorHex.value = color;
  themeForm.elements.themeMode.value = state.theme?.dark ? 'dark' : 'light';
  renderThemePresets();
  themeDialog.showModal();
};

themeColorPicker.oninput = () => {
  const color = normalizeHex(themeColorPicker.value);
  state.theme.color = color;
  themeColorHex.value = color;
  applyTheme(state.theme);
  renderThemePresets();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

themeColorHex.oninput = () => {
  const raw = themeColorHex.value.trim();
  const withHash = raw.startsWith('#') ? raw : `#${raw}`;
  if (/^#[0-9a-f]{6}$/i.test(withHash)) {
    const color = withHash.toLowerCase();
    state.theme.color = color;
    themeColorPicker.value = color;
    applyTheme(state.theme);
    renderThemePresets();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
};

themeForm.querySelectorAll('[name="themeMode"]').forEach(radio => {
  radio.onchange = () => {
    state.theme.dark = radio.value === 'dark';
    applyTheme(state.theme);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  };
});

document.querySelector('#reset-theme-btn').onclick = () => {
  state.theme = { ...DEFAULT_THEME };
  themeColorPicker.value = DEFAULT_THEME.color;
  themeColorHex.value = DEFAULT_THEME.color;
  themeForm.elements.themeMode.value = 'light';
  applyTheme(state.theme);
  renderThemePresets();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

themeForm.onsubmit = event => {
  event.preventDefault();
  themeDialog.close();
  save();
};

// ---------- Navigation & Filter Listeners ----------
document.querySelectorAll('#period-pills .period-pill').forEach(btn => {
  btn.onclick = () => {
    uiState.period = btn.dataset.period;
    render();
  };
});

document.querySelector('#month-filter').onchange = event => {
  uiState.selectedMonth = event.target.value;
  render();
};

document.querySelectorAll('#main-tabs .tab').forEach(btn => {
  btn.onclick = () => {
    uiState.activeTab = btn.dataset.tab;
    renderTabs();
  };
});

document.querySelector('#payday-search').oninput = event => {
  uiState.paydaySearch = event.target.value;
  renderPaydaysTab();
};

document.querySelector('#payday-status-filter').onchange = event => {
  uiState.paydayStatus = event.target.value;
  renderPaydaysTab();
};

document.querySelector('#daily-search').oninput = event => {
  uiState.dailySearch = event.target.value;
  renderDailyTab();
};

document.querySelector('#daily-category-filter').onchange = event => {
  uiState.dailyCategory = event.target.value;
  renderDailyTab();
};

document.querySelectorAll('dialog .close').forEach(btn => {
  btn.onclick = () => btn.closest('dialog').close();
});

populateCategorySelects();
render();

// ---------- PWA Install Prompt & Offline Service Worker Updates ----------
let deferredInstallPrompt = null;
const installButton = document.querySelector('#install-button');
const updateBanner = document.querySelector('#update-banner');
const reloadUpdateBtn = document.querySelector('#reload-update-btn');

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  deferredInstallPrompt = event;
  if (installButton) installButton.hidden = false;
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  if (installButton) installButton.hidden = true;
});

if (installButton) {
  installButton.onclick = async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installButton.hidden = true;
  };
}

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('./sw.js');
      registration.addEventListener('updatefound', () => {
        const nextWorker = registration.installing;
        if (!nextWorker) return;
        nextWorker.addEventListener('statechange', () => {
          if (nextWorker.state === 'installed' && navigator.serviceWorker.controller) {
            if (updateBanner) updateBanner.hidden = false;
          }
        });
      });

      if (reloadUpdateBtn) {
        reloadUpdateBtn.onclick = () => {
          if (registration.waiting) {
            registration.waiting.postMessage({ type: 'SKIP_WAITING' });
          } else {
            location.reload();
          }
        };
      }

      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return;
        refreshing = true;
        location.reload();
      });
    } catch {
      // Service worker registration skipped if unsupported or blocked
    }
  });
}
