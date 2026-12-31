# LAW-SPEC: Portugal 2026 IFICI / NHR 2.0 Tax Regime (`pt-nhr-ifici`)

## 1. Metadata & Effective Window
- **App Slug**: `pt-nhr-ifici`
- **Jurisdiction**: Portugal (PT — Autoridade Tributária e Aduaneira / AT)
- **Statute / Scheme**: Estatuto dos Benefícios Fiscais (EBF Art. 58.º-A — IFICI / NHR 2.0) — 20% Flat IRS on Qualifying Portuguese Cat A/B Income for 10 Consecutive Years, 0% Exemption on Qualifying Foreign Passive/Work Income (Excl. Pensions & Blacklisted Jurisdictions), & 5-Year Prior Non-Residency Requirement
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Portal das Finanças (AT) | Estatuto dos Benefícios Fiscais (Art. 58.º-A — Incentivo Fiscal à Investigação Científica e Inovação / IFICI: taxa 20 %, 10 anos, não residente nos 5 anos anteriores) | https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/bf_rep/Pages/estatuto-dos-beneficios-fiscais-indice.aspx |
| S2 | Diário da República | Portaria n.º 352/2024/1 — Regulamentação do IFICI (Atividades elegíveis e registo) | https://diariodarepublica.pt/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `qualifyingPtIncomeEur` | number | `>= 0` | `100000` | Annual qualifying Portuguese-source Cat A or Cat B income in EUR. |
| `foreignPassiveEur` | number | `>= 0` | `0` | Qualifying foreign dividends/interest/capital gains/rents (non-blacklisted). |
| `foreignPensionEur` | number | `>= 0` | `0` | Foreign pension (NOT exempt under IFICI; taxed at progressive IRS rates). |
| `wasPtResidentLast5Y` | boolean | `true` \| `false` | `false` | Must be `false` (non-resident in all 5 prior calendar years) to qualify. |

### 3.2 Core Statutory Rules (2026)
1. **Eligibility**: Must become PT tax resident without having been PT tax resident in any of the **5 preceding years**, and perform a qualifying scientific/R&D/startup/high-value role.
2. **Duration**: **`10 consecutive years`** (non-renewable).
3. **Portuguese Qualifying Cat A/B Income**: Flat **`20%`** IRS rate.
4. **Foreign Income**: Qualifying foreign passive/work income (non-blacklisted) is **`0%` exempt** (with progression); **foreign pensions are NOT exempt** under IFICI (taxed progressively, unlike legacy NHR 10%).

### 3.3 Exact Calculation Algorithm
```text
eligible = !wasPtResidentLast5Y and hasQualifyingActivity
if eligible:
  ptFlatIrsEur = round2(qualifyingPtIncomeEur * 0.20)
  foreignPassiveTaxEur = 0
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Eligible IFICI, €100,000 qualifying Cat A -> 20% flat = €20,000.00 IRS)**: `wasPtResidentLast5Y=false, qualifyingPtIncomeEur=100000, ptFlatIrsEur=20000` (S1).
2. **Case 2 (Eligible IFICI, €60,000 qualifying Cat A -> 20% flat = €12,000.00 IRS)**: `wasPtResidentLast5Y=false, qualifyingPtIncomeEur=60000, ptFlatIrsEur=12000` (S1).
3. **Case 3 (Eligible IFICI, €25,000 foreign dividends from non-blacklisted state -> €0.00 PT IRS)**: `wasPtResidentLast5Y=false, foreignPassiveEur=25000, foreignPassiveTaxEur=0` (S1).
4. **Case 4 (Eligible IFICI, €30,000 foreign pension -> NOT exempt under IFICI, taxed progressively)**: `wasPtResidentLast5Y=false, foreignPensionEur=30000, pensionExempt=false` (S1).
5. **Case 5 (Was PT resident in prior 5 years -> ineligible for IFICI 20% rate)**: `wasPtResidentLast5Y=true, eligible=false` (S1, S2).

## 5. Uncertainties & Open Questions
- **Runtime Audit (`MISMATCH`, `HIGH`)**: Runtime `calc.js` omits `wasPtResidentLast5Y` eligibility guard (Spot Check 5) and `foreignPensionEur` progressive-tax handling (Spot Check 4), and applies `20%` IFICI after Cat A/B deductions (`€17,800` on `€100k` Cat A, `€10,680` on `€60k` Cat A) vs LAW-SPEC Spot Checks 1–2 gross `20%` (`€20,000` / `€12,000`); Spot Check 3 (`€0` foreign passive) matches.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `implementation-bug` | Independent R0 audit found `calc.js` omits 5-year non-residency guard (Case 5) and foreign pension progressive handling (Case 4), and applies 20% after Cat A/B deductions. | S1, S2 |
