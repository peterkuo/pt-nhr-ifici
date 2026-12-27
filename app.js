'use strict';

const el = id => document.getElementById(id);
const storageKey = 'pt-nhr-ifici.language';
const stateKey = 'pt-nhr-ifici.state';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const toastUndo = el('toastUndo');
let toastTimer = 0;
let undoSnapshot = null;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (toastUndo) {
    if (options.onUndo) {
      undoSnapshot = options.onUndo;
      toastUndo.hidden = false;
    } else {
      undoSnapshot = null;
      toastUndo.hidden = true;
    }
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  const duration = options.onUndo ? 4500 : (options.durationMs || 1800);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
    undoSnapshot = null;
    if (toastUndo) toastUndo.hidden = true;
  }, duration);
}

if (toastUndo) {
  toastUndo.onclick = () => {
    const fn = undoSnapshot;
    undoSnapshot = null;
    toastUndo.hidden = true;
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
    if (typeof fn === 'function') fn();
  };
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

const DEFAULT_STATE = Object.freeze({
  taxYear: '2026',
  grossEur: 85_000,
  category: 'A',
  filingStatus: 'single',
  includeSS: true,
  foreignEur: 0
});

let state = { ...DEFAULT_STATE };

// Hydrate from URL hash first (stateless share), then localStorage
const fromHash = typeof parseShareHash === 'function' ? parseShareHash(location.hash) : null;
if (fromHash) {
  state = fromHash;
} else {
  try {
    const raw = localStorage.getItem(stateKey);
    if (raw) state = normalizeConfig(JSON.parse(raw));
  } catch {}
}
if (state.foreignEur > 0 && el('advDetails')) {
  el('advDetails').open = true;
}

let activeTab = 'compare';
const workspace = document.querySelector('.workspace');
const tabButtons = [...document.querySelectorAll('.tabs [role="tab"]')];

function setTab(tabName) {
  activeTab = tabName;
  if (workspace) workspace.dataset.activeTab = tabName;
  for (const btn of tabButtons) {
    btn.setAttribute('aria-selected', btn.dataset.tab === tabName ? 'true' : 'false');
  }
  const bd = el('bracketsDetails');
  if (bd && tabName === 'brackets') bd.open = true;
}

for (const btn of tabButtons) {
  btn.onclick = () => setTab(btn.dataset.tab);
}

function saveState() {
  try { localStorage.setItem(stateKey, JSON.stringify(state)); } catch {}
}

function getLangCode() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatEur(cents, code) {
  const locale = code === 'pt' ? 'pt-PT' : 'en-IE';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(Math.round(cents / 100));
}

function formatNum(eur, code) {
  const locale = code === 'pt' ? 'pt-PT' : 'en-IE';
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0
  }).format(eur);
}

function formatPct(val, code) {
  const locale = code === 'pt' ? 'pt-PT' : 'en-US';
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  }).format(val);
}

function renderLawBanner(t) {
  const banner = el('lawReviewBanner');
  const txt = el('lawReviewText');
  if (!banner || !txt) return;
  const due = typeof isLawReviewDue === 'function' ? isLawReviewDue() : false;
  banner.hidden = !due;
  if (due) {
    txt.textContent = t.lawReviewNotice.replace('{date}', LAW_META.reviewDue);
  }
}

function renderAll() {
  const code = getLangCode();
  const t = messages[code];
  const res = calculateComparison(state);

  renderLawBanner(t);

  // Sync controls
  const grossEl = el('grossInput');
  if (document.activeElement !== grossEl) grossEl.value = String(state.grossEur);
  const foreignEl = el('foreignInput');
  if (document.activeElement !== foreignEl) foreignEl.value = String(state.foreignEur);

  el('grossHint').textContent = t.grossHint
    .replace('{cat}', res.config.category)
    .replace('{year}', res.config.taxYear);

  for (const btn of document.querySelectorAll('.preset-btn')) {
    const val = Number(btn.dataset.preset);
    btn.setAttribute('aria-pressed', val === state.grossEur ? 'true' : 'false');
  }
  for (const btn of document.querySelectorAll('[data-year]')) {
    btn.setAttribute('aria-pressed', btn.dataset.year === state.taxYear ? 'true' : 'false');
  }
  for (const btn of document.querySelectorAll('[data-cat]')) {
    btn.setAttribute('aria-pressed', btn.dataset.cat === state.category ? 'true' : 'false');
  }
  for (const btn of document.querySelectorAll('[data-filing]')) {
    btn.setAttribute('aria-pressed', btn.dataset.filing === state.filingStatus ? 'true' : 'false');
  }
  el('ssToggle').setAttribute('aria-pressed', state.includeSS ? 'true' : 'false');

  // Hero card
  const heroOut = el('heroOutput');
  const heroPill = el('heroPill');
  const heroLabel = el('heroLabel');
  const heroSub = el('heroSub');

  if (res.annualSavingsCents > 0) {
    heroLabel.textContent = t.heroLabelSave;
    const pctSaved = res.ordinary.totalTaxCents > 0
      ? ((res.annualSavingsCents / res.ordinary.totalTaxCents) * 100)
      : 0;
    heroPill.textContent = t.heroPillWin.replace('{pct}', formatPct(pctSaved, code));
    heroPill.classList.remove('is-even');
    heroOut.textContent = '+' + formatEur(res.annualSavingsCents, code);
    heroOut.classList.remove('is-even');
    heroSub.textContent = t.heroSub
      .replace('{monthly}', formatEur(res.monthlySavingsCents, code))
      .replace('{tenYr}', formatEur(res.tenYearSavingsCents, code));
  } else if (res.annualSavingsCents < 0) {
    heroLabel.textContent = t.heroLabelNeutral;
    heroPill.textContent = t.heroPillEven;
    heroPill.classList.add('is-even');
    heroOut.textContent = formatEur(res.annualSavingsCents, code);
    heroOut.classList.add('is-even');
    heroSub.textContent = t.heroSubLoss.replace('{diff}', formatEur(Math.abs(res.annualSavingsCents), code));
  } else {
    heroLabel.textContent = t.heroLabelZero;
    heroPill.textContent = t.heroPillZero;
    heroPill.classList.remove('is-even');
    heroOut.textContent = formatEur(0, code);
    heroOut.classList.remove('is-even');
    heroSub.textContent = t.heroSubZero;
  }

  // Visual tax-burden bars (max width scaled against 55% or max all-in rate)
  const maxBar = Math.max(50, res.ordinary.allInPct, res.ifici.allInPct);
  el('barIfici').style.width = Math.min(100, (res.ifici.allInPct / maxBar) * 100).toFixed(1) + '%';
  el('barOrdinary').style.width = Math.min(100, (res.ordinary.allInPct / maxBar) * 100).toFixed(1) + '%';
  el('barIficiPct').textContent = formatPct(res.ifici.allInPct, code) + '%';
  el('barOrdinaryPct').textContent = formatPct(res.ordinary.allInPct, code) + '%';

  // Comparison cards
  el('ificiTaxable').textContent = formatEur(res.taxableCents, code);
  el('ificiIrs').textContent = formatEur(res.ifici.irsCents, code);
  el('ificiSolidarity').textContent = formatEur(res.ifici.solidarityCents, code);
  el('ificiForeign').textContent = formatEur(res.ifici.foreignTaxCents, code);
  el('ificiSs').textContent = formatEur(res.ssCents, code);
  el('ificiNet').textContent = formatEur(res.ifici.netCents, code);
  el('ificiMonthly').textContent = formatEur(res.ifici.monthlyNetCents, code);
  el('ificiEff').textContent = formatPct(res.ifici.effectiveTaxPct, code) + '%';

  el('ordTaxable').textContent = formatEur(res.taxableCents, code);
  el('ordIrs').textContent = formatEur(res.ordinary.irsCents, code);
  el('ordSolidarity').textContent = formatEur(res.ordinary.solidarityCents, code);
  el('ordForeign').textContent = formatEur(res.ordinary.foreignTaxCents, code);
  el('ordSs').textContent = formatEur(res.ssCents, code);
  el('ordNet').textContent = formatEur(res.ordinary.netCents, code);
  el('ordMonthly').textContent = formatEur(res.ordinary.monthlyNetCents, code);
  el('ordMarginal').textContent = formatPct(res.ordinary.marginalRatePct, code) + '%';

  const hasForeign = res.foreignCents > 0;
  el('ificiForeignRow').hidden = !hasForeign;
  el('ordForeignRow').hidden = !hasForeign;
  el('ificiSsRow').hidden = !state.includeSS;
  el('ordSsRow').hidden = !state.includeSS;

  // Brackets table
  el('bracketsTitle').textContent = t.bracketsTitle.replace('{year}', res.config.taxYear);
  el('bracketsMeta').textContent = t.bracketsMeta
    .replace('{perPerson}', formatEur(res.perPersonTaxableCents, code))
    .replace('{ded}', formatEur(res.specificDeductionCents, code));

  const tbody = el('bracketsBody');
  tbody.textContent = '';
  for (const s of res.ordinary.slices) {
    const tr = document.createElement('tr');
    if (s.sliceCents > 0) tr.classList.add('is-active');
    else tr.classList.add('is-zero');

    const labelCell = document.createElement('td');
    if (s.fromEur === 0) {
      labelCell.textContent = t.upToLimit.replace('{to}', formatNum(s.toEur, code));
    } else if (s.toEur === Infinity) {
      labelCell.textContent = t.overLimit.replace('{from}', formatNum(s.fromEur, code));
    } else {
      labelCell.textContent = t.rangeLimit
        .replace('{from}', formatNum(s.fromEur, code))
        .replace('{to}', formatNum(s.toEur, code));
    }

    const rateCell = document.createElement('td');
    rateCell.textContent = formatPct(s.ratePct, code) + '%';

    const sliceCell = document.createElement('td');
    sliceCell.textContent = formatEur(s.sliceCents * res.divisor, code);

    const taxCell = document.createElement('td');
    taxCell.textContent = formatEur(s.taxCents * res.divisor, code);

    tr.append(labelCell, rateCell, sliceCell, taxCell);
    tbody.append(tr);
  }
}

function translate() {
  const code = getLangCode();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (t[key] !== undefined) node.textContent = t[key];
  }
  const presetsGroup = document.querySelector('.preset-row');
  if (presetsGroup) presetsGroup.setAttribute('aria-label', t.presetsAria);
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'pt-nhr-ifici', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  renderAll();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

// Input bindings
el('grossInput').oninput = () => {
  const raw = el('grossInput').value;
  state.grossEur = raw === '' ? 0 : clampEur(raw, state.grossEur);
  saveState();
  renderAll();
};
el('grossInput').onchange = () => {
  el('grossInput').value = String(state.grossEur);
};

el('foreignInput').oninput = () => {
  const raw = el('foreignInput').value;
  state.foreignEur = raw === '' ? 0 : clampEur(raw, state.foreignEur);
  saveState();
  renderAll();
};
el('foreignInput').onchange = () => {
  el('foreignInput').value = String(state.foreignEur);
};

for (const btn of document.querySelectorAll('.preset-btn')) {
  btn.onclick = () => {
    state.grossEur = Number(btn.dataset.preset);
    el('grossInput').value = String(state.grossEur);
    saveState();
    renderAll();
  };
}

for (const btn of document.querySelectorAll('[data-year]')) {
  btn.onclick = () => {
    state.taxYear = btn.dataset.year;
    saveState();
    renderAll();
  };
}

for (const btn of document.querySelectorAll('[data-cat]')) {
  btn.onclick = () => {
    state.category = btn.dataset.cat;
    saveState();
    renderAll();
  };
}

for (const btn of document.querySelectorAll('[data-filing]')) {
  btn.onclick = () => {
    state.filingStatus = btn.dataset.filing;
    saveState();
    renderAll();
  };
}

el('ssToggle').onclick = () => {
  state.includeSS = !state.includeSS;
  saveState();
  renderAll();
};

el('resetBtn').onclick = () => {
  const prev = { ...state };
  state = { ...DEFAULT_STATE };
  el('grossInput').value = String(state.grossEur);
  el('foreignInput').value = String(state.foreignEur);
  saveState();
  renderAll();
  const t = messages[getLangCode()];
  showToast(t.resetDone, {
    onUndo: () => {
      state = prev;
      el('grossInput').value = String(state.grossEur);
      el('foreignInput').value = String(state.foreignEur);
      saveState();
      renderAll();
      showToast(messages[getLangCode()].restored);
    }
  });
};

function buildSummaryText() {
  const code = getLangCode();
  const t = messages[code];
  const res = calculateComparison(state);
  const filingLabel = res.config.filingStatus === 'joint' ? t.filingJoint : t.filingSingle;
  return t.summaryTemplate
    .replace('{year}', res.config.taxYear)
    .replace('{cat}', res.config.category)
    .replace('{filing}', filingLabel)
    .replace('{gross}', formatEur(res.totalGrossCents, code))
    .replace('{taxable}', formatEur(res.taxableCents, code))
    .replace('{ificiNet}', formatEur(res.ifici.netCents, code))
    .replace('{ificiTax}', formatEur(res.ifici.totalTaxCents, code))
    .replace('{ificiEff}', formatPct(res.ifici.effectiveTaxPct, code))
    .replace('{ordNet}', formatEur(res.ordinary.netCents, code))
    .replace('{ordTax}', formatEur(res.ordinary.totalTaxCents, code))
    .replace('{ordEff}', formatPct(res.ordinary.effectiveTaxPct, code))
    .replace('{savings}', formatEur(res.annualSavingsCents, code))
    .replace('{monthly}', formatEur(res.monthlySavingsCents, code))
    .replace('{tenYr}', formatEur(res.tenYearSavingsCents, code));
}

async function copyText(text, okMsg, failMsg) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg);
      return true;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? okMsg : failMsg);
    return ok;
  } catch {
    showToast(failMsg);
    return false;
  }
}

el('copyBtn').onclick = () => {
  const t = messages[getLangCode()];
  copyText(buildSummaryText(), t.copied, t.copyFallback);
};

el('shareBtn').onclick = async () => {
  const code = getLangCode();
  const t = messages[code];
  const res = calculateComparison(state);
  const hash = buildShareHash(state);
  const base = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
  const url = base ? base + hash : '';
  const tpl = res.annualSavingsCents >= 0 ? t.shareSummaryText : t.shareSummaryLoss;
  const text = tpl
    .replace('{year}', res.config.taxYear)
    .replace('{cat}', res.config.category)
    .replace('{gross}', formatEur(res.totalGrossCents, code))
    .replace('{ificiNet}', formatEur(res.ifici.netCents, code))
    .replace('{ordNet}', formatEur(res.ordinary.netCents, code))
    .replace('{savings}', formatEur(res.annualSavingsCents, code))
    .replace('{diff}', formatEur(Math.abs(res.annualSavingsCents), code))
    .replace('{tenYr}', formatEur(res.tenYearSavingsCents, code));
  const payload = url ? `${text}\n${url}` : text;

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share(url ? { title: document.title, text, url } : { title: document.title, text });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  await copyText(payload, t.shareCopied, t.shareFailed);
};

function handlePrint() {
  const bd = el('bracketsDetails');
  if (bd) bd.open = true;
  window.print();
}
window.addEventListener('beforeprint', () => {
  const bd = el('bracketsDetails');
  if (bd) bd.open = true;
});
el('printBtn').onclick = handlePrint;
el('printBtnBrackets').onclick = handlePrint;

translate();
