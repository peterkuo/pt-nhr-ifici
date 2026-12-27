'use strict';

// Portugal IFICI (NHR 2.0 · Art. 58.º-A EBF) 20% Flat Tax vs Ordinary Progressive IRS
// (CIRS Art. 68.º & Art. 68.º-A Solidarity Surcharge) + Social Security engine.
// All monetary calculations are performed in integer Euro cents (1 EUR = 100 cents).

const LAW_META = Object.freeze({
  region: 'PT',
  taxYear: '2025-2026',
  effectiveFrom: '2025-01-01',
  reviewDue: '2027-01-01',
  authority: 'Autoridade Tributária e Aduaneira (AT) · CIRS Art. 68.º / 68.º-A & EBF Art. 58.º-A',
  officialUrl: 'https://www.portaldasfinancas.gov.pt/'
});

const MAX_EUR = 10_000_000;
const MAX_CENTS = MAX_EUR * 100;

// Mainland Portugal progressive brackets [upperEur, rateBps] (100 bps = 1%).
const TAX_YEARS = Object.freeze({
  '2025': Object.freeze({
    year: '2025',
    iasCents: 52_250,           // 522.50 EUR (Portaria 6-B/2025)
    catAFloorCents: 446_215,    // 8.54 x IAS = 4,462.15 EUR (CIRS Art. 25.º)
    sourceNote: 'OE 2025 & Lei n.º 55-A/2025 (CIRS Art. 68.º)',
    brackets: Object.freeze([
      [8_059, 1250],
      [12_160, 1600],
      [17_233, 2150],
      [22_306, 2440],
      [28_400, 3140],
      [41_629, 3490],
      [44_987, 4310],
      [83_696, 4460],
      [Infinity, 4800]
    ])
  }),
  '2026': Object.freeze({
    year: '2026',
    iasCents: 53_713,           // 537.13 EUR
    catAFloorCents: 458_709,    // 8.54 x IAS = 4,587.09 EUR (CIRS Art. 25.º)
    sourceNote: 'OE 2026 & DL n.º 212/2026 (CIRS Art. 68.º)',
    brackets: Object.freeze([
      [8_342, 1220],
      [12_587, 1520],
      [17_838, 2070],
      [23_089, 2360],
      [29_397, 3060],
      [43_090, 3460],
      [46_566, 4310],
      [86_634, 4460],
      [Infinity, 4800]
    ])
  })
});

const IFICI_RATE_BPS = 2000;      // 20.00% flat rate (Art. 58.º-A EBF)
const FOREIGN_RATE_BPS = 2800;    // 28.00% autonomous rate (Art. 72.º CIRS)
const SOLIDARITY_LOW_EUR = 80_000;
const SOLIDARITY_HIGH_EUR = 250_000;
const SOLIDARITY_LOW_BPS = 250;   // 2.5%
const SOLIDARITY_HIGH_BPS = 500;  // 5.0%

function isLawReviewDue(now = new Date()) {
  const utcDay = new Date(Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  )).toISOString().slice(0, 10);
  return utcDay > LAW_META.reviewDue;
}

function clampEur(val, fallback = 85_000) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(MAX_EUR, Math.max(0, Math.round(n * 100) / 100));
}

function toCents(eur, fallbackEur = 0) {
  const clamped = clampEur(eur, fallbackEur);
  return Math.min(MAX_CENTS, Math.max(0, Math.round(clamped * 100)));
}

function normalizeConfig(input = {}) {
  const taxYear = Object.hasOwn(TAX_YEARS, String(input.taxYear)) ? String(input.taxYear) : '2026';
  const grossEur = clampEur(input.grossEur, 85_000);
  const category = input.category === 'B' ? 'B' : 'A';
  const filingStatus = input.filingStatus === 'joint' ? 'joint' : 'single';
  const includeSS = input.includeSS !== false;
  const foreignEur = clampEur(input.foreignEur, 0);
  return { taxYear, grossEur, category, filingStatus, includeSS, foreignEur };
}

function computeProgressiveBrackets(perPersonTaxableCents, brackets) {
  let prevCents = 0;
  let totalTaxCents = 0;
  let marginalRateBps = brackets[0][1];
  const slices = [];

  for (let i = 0; i < brackets.length; i++) {
    const [upperEur, rateBps] = brackets[i];
    const upperCents = upperEur === Infinity ? Infinity : upperEur * 100;
    const spanCents = Math.max(0, Math.min(perPersonTaxableCents, upperCents) - prevCents);
    const taxCents = Math.round((spanCents * rateBps) / 10_000);
    if (spanCents > 0) marginalRateBps = rateBps;
    totalTaxCents += taxCents;
    slices.push({
      index: i + 1,
      fromEur: Math.round(prevCents / 100),
      toEur: upperEur,
      ratePct: rateBps / 100,
      sliceCents: spanCents,
      taxCents
    });
    prevCents = upperCents;
  }

  return { totalTaxCents, marginalRateBps, slices };
}

function computeSolidarity(perPersonTaxableCents) {
  const lowThreshold = SOLIDARITY_LOW_EUR * 100;
  const highThreshold = SOLIDARITY_HIGH_EUR * 100;
  if (perPersonTaxableCents <= lowThreshold) return 0;
  const lowSlice = Math.min(perPersonTaxableCents, highThreshold) - lowThreshold;
  const highSlice = Math.max(0, perPersonTaxableCents - highThreshold);
  return Math.round((lowSlice * SOLIDARITY_LOW_BPS) / 10_000) +
    Math.round((highSlice * SOLIDARITY_HIGH_BPS) / 10_000);
}

function calculateComparison(input = {}) {
  const cfg = normalizeConfig(input);
  const yearSpec = TAX_YEARS[cfg.taxYear];
  const grossCents = toCents(cfg.grossEur, 85_000);
  const foreignCents = toCents(cfg.foreignEur, 0);
  const totalGrossCents = grossCents + foreignCents;

  // Statutory Social Security (Segurança Social)
  let statutorySsCents = 0;
  if (cfg.category === 'A') {
    statutorySsCents = Math.round((grossCents * 11) / 100);
  } else {
    // Category B: 21.4% on 70% of gross, capped at 12 x IAS / month (144 x IAS / year)
    const relevantAnnual = Math.round((grossCents * 70) / 100);
    const annualCap = yearSpec.iasCents * 144;
    statutorySsCents = Math.round((Math.min(relevantAnnual, annualCap) * 214) / 1000);
  }
  const ssCents = cfg.includeSS ? statutorySsCents : 0;

  // Specific Deduction (Art. 25.º CIRS for Cat. A) or Simplified Regime 75% (Art. 31.º CIRS for Cat. B)
  let specificDeductionCents = 0;
  let taxableCents = 0;
  if (grossCents > 0) {
    if (cfg.category === 'A') {
      specificDeductionCents = Math.min(grossCents, Math.max(yearSpec.catAFloorCents, statutorySsCents));
      taxableCents = Math.max(0, grossCents - specificDeductionCents);
    } else {
      taxableCents = Math.round((grossCents * 75) / 100);
      specificDeductionCents = grossCents - taxableCents;
    }
  }

  // Ordinary Progressive IRS (with optional joint quotient = 2)
  const divisor = cfg.filingStatus === 'joint' ? 2 : 1;
  const perPersonTaxableCents = Math.round(taxableCents / divisor);
  const bracketCalc = computeProgressiveBrackets(perPersonTaxableCents, yearSpec.brackets);
  const ordinaryIrsCents = bracketCalc.totalTaxCents * divisor;
  const ordinarySolidarityCents = computeSolidarity(perPersonTaxableCents) * divisor;
  const ordinaryForeignTaxCents = Math.round((foreignCents * FOREIGN_RATE_BPS) / 10_000);
  const ordinaryTotalTaxCents = ordinaryIrsCents + ordinarySolidarityCents + ordinaryForeignTaxCents;
  const ordinaryNetCents = totalGrossCents - ordinaryTotalTaxCents - ssCents;

  // IFICI / NHR 2.0 (20% flat on qualifying Cat A/B taxable income, 0% solidarity, 0% eligible foreign passive)
  const ificiIrsCents = Math.round((taxableCents * IFICI_RATE_BPS) / 10_000);
  const ificiSolidarityCents = 0;
  const ificiForeignTaxCents = 0;
  const ificiTotalTaxCents = ificiIrsCents + ificiSolidarityCents + ificiForeignTaxCents;
  const ificiNetCents = totalGrossCents - ificiTotalTaxCents - ssCents;

  // Savings & Effective Rates
  const annualSavingsCents = ificiNetCents - ordinaryNetCents;
  const monthlySavingsCents = Math.round(annualSavingsCents / 12);
  const tenYearSavingsCents = annualSavingsCents * 10;

  const ordinaryEffPct = totalGrossCents > 0 ? (ordinaryTotalTaxCents / totalGrossCents) * 100 : 0;
  const ificiEffPct = totalGrossCents > 0 ? (ificiTotalTaxCents / totalGrossCents) * 100 : 0;
  const ordinaryAllInPct = totalGrossCents > 0 ? ((ordinaryTotalTaxCents + ssCents) / totalGrossCents) * 100 : 0;
  const ificiAllInPct = totalGrossCents > 0 ? ((ificiTotalTaxCents + ssCents) / totalGrossCents) * 100 : 0;

  return {
    config: cfg,
    yearSpec,
    grossCents,
    foreignCents,
    totalGrossCents,
    specificDeductionCents,
    taxableCents,
    perPersonTaxableCents,
    divisor,
    ssCents,
    ordinary: {
      irsCents: ordinaryIrsCents,
      solidarityCents: ordinarySolidarityCents,
      foreignTaxCents: ordinaryForeignTaxCents,
      totalTaxCents: ordinaryTotalTaxCents,
      netCents: ordinaryNetCents,
      monthlyNetCents: Math.round(ordinaryNetCents / 12),
      marginalRatePct: bracketCalc.marginalRateBps / 100,
      effectiveTaxPct: ordinaryEffPct,
      allInPct: ordinaryAllInPct,
      slices: bracketCalc.slices
    },
    ifici: {
      irsCents: ificiIrsCents,
      solidarityCents: ificiSolidarityCents,
      foreignTaxCents: ificiForeignTaxCents,
      totalTaxCents: ificiTotalTaxCents,
      netCents: ificiNetCents,
      monthlyNetCents: Math.round(ificiNetCents / 12),
      flatRatePct: IFICI_RATE_BPS / 100,
      effectiveTaxPct: ificiEffPct,
      allInPct: ificiAllInPct
    },
    annualSavingsCents,
    monthlySavingsCents,
    tenYearSavingsCents,
    ificiBeneficial: annualSavingsCents > 0
  };
}

function buildShareHash(input = {}) {
  const cfg = normalizeConfig(input);
  const p = new URLSearchParams();
  p.set('y', cfg.taxYear);
  p.set('g', String(cfg.grossEur));
  p.set('c', cfg.category);
  p.set('f', cfg.filingStatus);
  p.set('ss', cfg.includeSS ? '1' : '0');
  if (cfg.foreignEur > 0) p.set('fx', String(cfg.foreignEur));
  return '#' + p.toString();
}

function parseShareHash(hashStr) {
  if (!hashStr || typeof hashStr !== 'string') return null;
  const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
  if (!raw || !raw.includes('g=')) return null;
  const p = new URLSearchParams(raw);
  return normalizeConfig({
    taxYear: p.get('y'),
    grossEur: p.get('g'),
    category: p.get('c'),
    filingStatus: p.get('f'),
    includeSS: p.get('ss') !== '0',
    foreignEur: p.get('fx') || 0
  });
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    TAX_YEARS,
    MAX_EUR,
    MAX_CENTS,
    IFICI_RATE_BPS,
    isLawReviewDue,
    clampEur,
    toCents,
    normalizeConfig,
    computeProgressiveBrackets,
    computeSolidarity,
    calculateComparison,
    buildShareHash,
    parseShareHash
  };
}
