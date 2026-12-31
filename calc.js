/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.ptNhrIficiCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('pt-nhr-ifici: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "pt-nhr-ifici-ebf58a-2026",
    region: "PT",
    taxYear: 2026,
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "Autoridade Tributária e Aduaneira (AT) · EBF Art. 58.º-A (IFICI / NHR 2.0), Portaria n.º 352/2024/1 & CIRS Art. 68.º / 68.º-A / 72.º",
    officialUrl: "https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/bf_rep/Pages/estatuto-dos-beneficios-fiscais-indice.aspx",
    currency: "EUR",
    timeZone: "Europe/Lisbon"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'pt-nhr-ifici-state-v2',
    mirrorV2: 'pt-nhr-ifici-mirror-v2',
    optIn: 'pt-nhr-ifici-optin-v2',
    optInGen: 'pt-nhr-ifici-optingen-v2',
    lang: 'pt-nhr-ifici-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "wasPtResidentLast5Y": "no",
  "hasQualifyingActivity": "yes",
  "qualifyingPtIncomeEur": "100000.00",
  "foreignPassiveEur": "0.00",
  "foreignPensionEur": "0.00",
  "filingStatus": "single"
});

  const PRESETS = Object.freeze({
  "ifici100k": {
    "wasPtResidentLast5Y": "no",
    "hasQualifyingActivity": "yes",
    "qualifyingPtIncomeEur": "100000.00",
    "foreignPassiveEur": "0.00",
    "foreignPensionEur": "0.00",
    "filingStatus": "single"
  },
  "ifici60k": {
    "wasPtResidentLast5Y": "no",
    "hasQualifyingActivity": "yes",
    "qualifyingPtIncomeEur": "60000.00",
    "foreignPassiveEur": "25000.00",
    "foreignPensionEur": "0.00",
    "filingStatus": "single"
  },
  "foreignPension": {
    "wasPtResidentLast5Y": "no",
    "hasQualifyingActivity": "yes",
    "qualifyingPtIncomeEur": "0.00",
    "foreignPassiveEur": "0.00",
    "foreignPensionEur": "30000.00",
    "filingStatus": "single"
  },
  "ineligible5y": {
    "wasPtResidentLast5Y": "yes",
    "hasQualifyingActivity": "yes",
    "qualifyingPtIncomeEur": "100000.00",
    "foreignPassiveEur": "0.00",
    "foreignPensionEur": "0.00",
    "filingStatus": "single"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computePtNhrIfici: evaluate,
    evaluateRuntimeWithDrafts
  });
});
