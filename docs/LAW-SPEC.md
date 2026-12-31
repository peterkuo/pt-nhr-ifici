# LAW-SPEC: Portugal 2026 IFICI / NHR 2.0 Tax Regime (`pt-nhr-ifici`)

## 1. Metadata & Effective Window
- **App Slug**: `pt-nhr-ifici`
- **Jurisdiction**: Portugal (PT — Autoridade Tributária e Aduaneira / AT)
- **Statute / Scheme**: Estatuto dos Benefícios Fiscais (EBF Art. 58.º-A — IFICI / NHR 2.0) & Código do IRS (CIRS Art. 68.º, 68.º-A, 72.º) — 20% Flat IRS on Qualifying Portuguese Cat A/B Income for 10 Consecutive Years, 0% Exemption on Qualifying Foreign Passive Income (Non-Blacklisted), Progressive IRS on Foreign Pensions (NOT Exempt), & 5-Year Prior Non-Residency Guard
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); integer Euro cents (`1 EUR = 100 cents`), rounded half-up to 2 decimal places (`HALF_UP`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Portal das Finanças (AT) | Estatuto dos Benefícios Fiscais (Art. 58.º-A — Incentivo Fiscal à Investigação Científica e Inovação / IFICI: taxa 20 %, 10 anos consecutivos, não residente nos 5 anos anteriores, exclusão de pensões estrangeiras) | https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/bf_rep/Pages/estatuto-dos-beneficios-fiscais-indice.aspx |
| S2 | Diário da República | Portaria n.º 352/2024/1 — Regulamentação do IFICI (Atividades elegíveis, profissões altamente qualificadas e registo) | https://diariodarepublica.pt/ |
| S3 | Portal das Finanças (AT) | Código do IRS (Art. 68.º Taxas Gerais 2026 / OE 2026, Art. 68.º-A Taxa Adicional de Solidariedade, Art. 72.º Taxa Autónoma 28 % sobre rendimentos passivos) | https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cirs_rep/Pages/codigo-do-irs-indice.aspx |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `wasPtResidentLast5Y` | enum | `"no"` \| `"yes"` | `"no"` | Must be `"no"` (non-resident in all 5 preceding calendar years) to qualify for IFICI. |
| `hasQualifyingActivity` | enum | `"yes"` \| `"no"` | `"yes"` | Must be `"yes"` (eligible scientific/R&D/startup/high-value role under Portaria n.º 352/2024/1) to qualify. |
| `qualifyingPtIncomeEur` | money (EUR) | `0.00` .. `10000000.00` | `100000.00` | Annual qualifying Portuguese-source Cat A or Cat B income in EUR (ungrouped, ≤ 2 dp). |
| `foreignPassiveEur` | money (EUR) | `0.00` .. `10000000.00` | `0.00` | Qualifying foreign dividends/interest/capital gains/rents from non-blacklisted jurisdictions (EUR). |
| `foreignPensionEur` | money (EUR) | `0.00` .. `10000000.00` | `0.00` | Foreign pension in EUR (NOT exempt under IFICI; taxed at progressive 2026 IRS rates). |
| `filingStatus` | enum | `"single"` \| `"joint"` | `"single"` | Progressive IRS marital splitting quotient (`1` single, `2` joint). |

### 3.2 Core Statutory Rules (2026)
1. **Eligibility Guard (EBF Art. 58.º-A n.º 1)**: Must become PT tax resident without having been PT tax resident in any of the **5 preceding calendar years** (`wasPtResidentLast5Y === "no"`) AND perform a qualifying activity (`hasQualifyingActivity === "yes"`). If ineligible, the 20% flat rate and foreign passive exemption do not apply and tax falls back to Ordinary Progressive IRS.
2. **Duration**: **`10 consecutive years`** (non-renewable; `0` if ineligible).
3. **Portuguese Qualifying Cat A/B Income**: Flat **`20.00%`** IRS rate applied directly to `qualifyingPtIncomeEur` (`round2(qualifyingPtIncomeEur * 0.20)`), with `0%` solidarity surcharge on the 20%-taxed qualifying income.
4. **Foreign Passive Income (Non-Blacklisted)**: **`0%` exempt** under IFICI vs **`28.00%`** autonomous IRS rate (CIRS Art. 72.º) under ordinary residency.
5. **Foreign Pensions**: **NOT exempt (`pensionExempt = false`)** under IFICI (unlike legacy NHR 1.0's 10% rate); taxed under 2026 Mainland Portugal progressive IRS brackets (CIRS Art. 68.º) plus solidarity surcharge (CIRS Art. 68.º-A).
6. **2026 Mainland Portugal Progressive IRS Brackets (CIRS Art. 68.º, per taxpayer)**:
   - ≤ €8,342: `12.20%` | €8,342–€12,587: `15.20%` | €12,587–€17,838: `20.70%` | €17,838–€23,089: `23.60%` | €23,089–€29,397: `30.60%` | €29,397–€43,090: `34.60%` | €43,090–€46,566: `43.10%` | €46,566–€86,634: `44.60%` | > €86,634: `48.00%`.
   - **Solidarity Surcharge (CIRS Art. 68.º-A, per taxpayer)**: `0%` up to €80,000; `2.50%` on €80,000–€250,000; `5.00%` above €250,000.

### 3.3 Exact Calculation Algorithm
```text
eligible = (wasPtResidentLast5Y == "no") AND (hasQualifyingActivity == "yes")
pensionExempt = false
divisor = (filingStatus == "joint") ? 2 : 1

ordinaryProgressiveIrsEur = progressiveIrs2026(round2((qualifyingPtIncomeEur + foreignPensionEur) / divisor)) * divisor
ordinarySolidarityEur     = solidarity2026(round2((qualifyingPtIncomeEur + foreignPensionEur) / divisor)) * divisor
ordinaryForeignPassiveTaxEur = round2(foreignPassiveEur * 0.28)
ordinaryTotalTaxEur       = ordinaryProgressiveIrsEur + ordinarySolidarityEur + ordinaryForeignPassiveTaxEur

foreignPensionTaxEur = (progressiveIrs2026(round2(foreignPensionEur / divisor)) + solidarity2026(round2(foreignPensionEur / divisor))) * divisor

if eligible:
  ificiDurationYears   = 10
  ptFlatIrsEur         = round2(qualifyingPtIncomeEur * 0.20)
  foreignPassiveTaxEur = 0
  ificiTotalTaxEur     = ptFlatIrsEur + foreignPassiveTaxEur + foreignPensionTaxEur
  annualSavingsEur     = ordinaryTotalTaxEur - ificiTotalTaxEur
  tenYearSavingsEur    = annualSavingsEur * 10
else:
  ificiDurationYears   = 0
  ptFlatIrsEur         = 0
  foreignPassiveTaxEur = ordinaryForeignPassiveTaxEur
  ificiTotalTaxEur     = ordinaryTotalTaxEur
  annualSavingsEur     = 0
  tenYearSavingsEur    = 0
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Eligible IFICI, €100,000 qualifying Cat A/B -> 20% flat = €20,000.00 IRS; Ordinary = €36,941.36 -> saves €16,941.36/yr)**: `wasPtResidentLast5Y="no", hasQualifyingActivity="yes", qualifyingPtIncomeEur="100000.00"` -> `eligible=true, ptFlatIrsEur=2000000, ificiTotalTaxEur=2000000, ordinaryTotalTaxEur=3694136, annualSavingsEur=1694136` (S1, S3).
2. **Case 2 (Eligible IFICI, €60,000 qualifying Cat A/B -> 20% flat = €12,000.00 IRS; Ordinary = €18,146.91 -> saves €6,146.91/yr)**: `wasPtResidentLast5Y="no", hasQualifyingActivity="yes", qualifyingPtIncomeEur="60000.00"` -> `eligible=true, ptFlatIrsEur=1200000, ificiTotalTaxEur=1200000, ordinaryTotalTaxEur=1814691, annualSavingsEur=614691` (S1, S3).
3. **Case 3 (Eligible IFICI, €25,000 foreign dividends from non-blacklisted state -> €0.00 PT IRS vs €7,000.00 at 28%)**: `wasPtResidentLast5Y="no", hasQualifyingActivity="yes", qualifyingPtIncomeEur="0.00", foreignPassiveEur="25000.00"` -> `eligible=true, foreignPassiveTaxEur=0, ordinaryForeignPassiveTaxEur=700000, annualSavingsEur=700000` (S1, S3).
4. **Case 4 (Eligible IFICI, €30,000 foreign pension -> NOT exempt under IFICI, taxed progressively at €6,128.05)**: `wasPtResidentLast5Y="no", hasQualifyingActivity="yes", qualifyingPtIncomeEur="0.00", foreignPensionEur="30000.00"` -> `eligible=true, pensionExempt=false, foreignPensionTaxEur=612805, ificiTotalTaxEur=612805, annualSavingsEur=0` (S1, S3).
5. **Case 5 (Was PT resident in prior 5 years -> ineligible for IFICI 20% rate, falls back to Ordinary IRS €36,941.36)**: `wasPtResidentLast5Y="yes", hasQualifyingActivity="yes", qualifyingPtIncomeEur="100000.00"` -> `eligible=false, ificiDurationYears=0, ptFlatIrsEur=0, ificiTotalTaxEur=3694136, annualSavingsEur=0` (S1, S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `implementation-bug` | Independent R0 audit found legacy `calc.js` omitted 5-year non-residency guard (Case 5) and foreign pension progressive handling (Case 4), and applied 20% after Cat A/B deductions. | S1, S2 |
| 2026-12-31 | antigravity-v1.2-upgrade | `verified-enacted-in-force` | Rebuilt on `calculator-kit v1.2` (`descriptor.json` single source of truth): added 5-year non-residency guard (`wasPtResidentLast5Y`) & qualifying activity guard, progressive 2026 IRS taxation for foreign pensions (`pensionExempt=false`), direct 20% flat IRS on qualifying PT income, and 34 independent hand-calculated Oracles. | S1, S2, S3 |
