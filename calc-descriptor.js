'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "pt-nhr-ifici",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "PT",
    "jurisdiction": "Portugal (Autoridade Tributária e Aduaneira / AT)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Autoridade Tributária e Aduaneira (AT) · EBF Art. 58.º-A (IFICI / NHR 2.0), Portaria n.º 352/2024/1 & CIRS Art. 68.º / 68.º-A / 72.º",
    "officialUrl": "https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/bf_rep/Pages/estatuto-dos-beneficios-fiscais-indice.aspx",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Lisbon",
    "sources": [
      "Portal das Finanças (AT) — Estatuto dos Benefícios Fiscais (EBF Art. 58.º-A — IFICI / NHR 2.0): 20% flat IRS on qualifying PT Cat A/B income for 10 consecutive years, 0% exemption on non-blacklisted foreign passive income, 5-year prior non-residency guard, and progressive IRS on foreign pensions.",
      "Diário da República — Portaria n.º 352/2024/1: Qualifying scientific, R&D, startup and high-value activities and IFICI registration.",
      "Portal das Finanças (AT) — Código do IRS (CIRS Art. 68.º 2026 Mainland progressive brackets 12.2%–48.0%, Art. 68.º-A solidarity surcharge 2.5%/5.0%, Art. 72.º 28% autonomous rate on passive income)."
    ],
    "exclusions": [
      "Excludes Região Autónoma da Madeira and Açores regional IRS reductions, Segurança Social contributions, and 35% blacklisted-jurisdiction punitive rates.",
      "Does not model progression-clause interaction (isenção com progressividade) on non-exempt domestic income or itemized personal tax credits (deduções à coleta)."
    ],
    "assumptions": [
      "All EUR amounts are computed in exact BigInt Euro cents (1 EUR = 100 cents) with HALF_UP rounding.",
      "Under IFICI (when eligible), the 20% flat rate applies directly to qualifying Portuguese Cat A/B income; foreign pensions are NOT exempt and are taxed progressively under 2026 Mainland IRS brackets."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "pt-nhr-ifici-ebf58a-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "pt2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "wasPtResidentLast5Y",
      "type": "enum",
      "options": [
        "no",
        "yes"
      ],
      "default": "no",
      "privacy": "private",
      "required": true
    },
    {
      "id": "hasQualifyingActivity",
      "type": "enum",
      "options": [
        "yes",
        "no"
      ],
      "default": "yes",
      "privacy": "private",
      "required": true
    },
    {
      "id": "qualifyingPtIncomeEur",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "100000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "foreignPassiveEur",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "foreignPensionEur",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "filingStatus",
      "type": "enum",
      "options": [
        "single",
        "joint"
      ],
      "default": "single",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "pt2026": {
      "zero": "0",
      "one": "1",
      "ten": "10",
      "hundred": "100",
      "tenThousand": "10000",
      "ificiRateBps": "2000",
      "foreignPassiveRateBps": "2800",
      "validYesNoTable": {
        "yes": "1",
        "no": "1"
      },
      "isNoTable": {
        "no": "1",
        "yes": "0"
      },
      "isYesTable": {
        "yes": "1",
        "no": "0"
      },
      "validFilingTable": {
        "single": "1",
        "joint": "1"
      },
      "divisorTable": {
        "single": "1",
        "joint": "2"
      },
      "irsBrackets2026": [
        {
          "upTo": "8342",
          "rateNum": "1220"
        },
        {
          "upTo": "12587",
          "rateNum": "1520"
        },
        {
          "upTo": "17838",
          "rateNum": "2070"
        },
        {
          "upTo": "23089",
          "rateNum": "2360"
        },
        {
          "upTo": "29397",
          "rateNum": "3060"
        },
        {
          "upTo": "43090",
          "rateNum": "3460"
        },
        {
          "upTo": "46566",
          "rateNum": "4310"
        },
        {
          "upTo": "86634",
          "rateNum": "4460"
        },
        {
          "upTo": null,
          "rateNum": "4800"
        }
      ],
      "solidarityBrackets2026": [
        {
          "upTo": "80000",
          "rateNum": "0"
        },
        {
          "upTo": "250000",
          "rateNum": "250"
        },
        {
          "upTo": null,
          "rateNum": "500"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "res5yValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validYesNoTable",
        "$in.wasPtResidentLast5Y"
      ]
    },
    {
      "id": "guardRes5y",
      "op": "round.clamp",
      "args": [
        "$n.res5yValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "wasPtResidentLast5Y"
    },
    {
      "id": "actValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validYesNoTable",
        "$in.hasQualifyingActivity"
      ]
    },
    {
      "id": "guardAct",
      "op": "round.clamp",
      "args": [
        "$n.actValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "hasQualifyingActivity"
    },
    {
      "id": "filingValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validFilingTable",
        "$in.filingStatus"
      ]
    },
    {
      "id": "guardFiling",
      "op": "round.clamp",
      "args": [
        "$n.filingValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "filingStatus"
    },
    {
      "id": "guardPtIncome",
      "op": "round.clamp",
      "args": [
        "$in.qualifyingPtIncomeEur"
      ],
      "hardMin": "0",
      "hardMax": "1000000000",
      "errorField": "qualifyingPtIncomeEur"
    },
    {
      "id": "guardForeignPassive",
      "op": "round.clamp",
      "args": [
        "$in.foreignPassiveEur"
      ],
      "hardMin": "0",
      "hardMax": "1000000000",
      "errorField": "foreignPassiveEur"
    },
    {
      "id": "guardForeignPension",
      "op": "round.clamp",
      "args": [
        "$in.foreignPensionEur"
      ],
      "hardMin": "0",
      "hardMax": "1000000000",
      "errorField": "foreignPensionEur"
    },
    {
      "id": "isNonRes5YFlag",
      "op": "lookup.exact",
      "args": [
        "$p.isNoTable",
        "$in.wasPtResidentLast5Y"
      ],
      "requires": [
        "$n.guardRes5y"
      ]
    },
    {
      "id": "isNonRes5YBool",
      "op": "logic.eq",
      "args": [
        "$n.isNonRes5YFlag",
        "$p.one"
      ]
    },
    {
      "id": "isQualActFlag",
      "op": "lookup.exact",
      "args": [
        "$p.isYesTable",
        "$in.hasQualifyingActivity"
      ],
      "requires": [
        "$n.guardAct"
      ]
    },
    {
      "id": "isQualActBool",
      "op": "logic.eq",
      "args": [
        "$n.isQualActFlag",
        "$p.one"
      ]
    },
    {
      "id": "eligible",
      "op": "logic.and",
      "args": [
        "$n.isNonRes5YBool",
        "$n.isQualActBool"
      ]
    },
    {
      "id": "pensionExempt",
      "op": "const",
      "value": {
        "literal": false
      },
      "requires": [
        "$n.guardForeignPension"
      ]
    },
    {
      "id": "ificiDurationYearsCond",
      "op": "logic.if",
      "args": [
        "$n.eligible",
        "$p.ten",
        "$p.zero"
      ]
    },
    {
      "id": "ificiDurationYears",
      "op": "math.add",
      "args": [
        "$n.ificiDurationYearsCond",
        "$p.zero"
      ]
    },
    {
      "id": "divisor",
      "op": "lookup.exact",
      "args": [
        "$p.divisorTable",
        "$in.filingStatus"
      ],
      "requires": [
        "$n.guardFiling"
      ]
    },
    {
      "id": "ptFlatIrsRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.guardPtIncome",
        "$p.ificiRateBps",
        "$p.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ptFlatIrsCond",
      "op": "logic.if",
      "args": [
        "$n.eligible",
        "$n.ptFlatIrsRaw",
        "$p.zero"
      ]
    },
    {
      "id": "ptFlatIrsEur",
      "op": "math.add",
      "args": [
        "$n.ptFlatIrsCond",
        "$p.zero"
      ]
    },
    {
      "id": "ordinaryForeignPassiveTaxEur",
      "op": "math.mulDivRound",
      "args": [
        "$n.guardForeignPassive",
        "$p.foreignPassiveRateBps",
        "$p.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "foreignPassiveTaxCond",
      "op": "logic.if",
      "args": [
        "$n.eligible",
        "$p.zero",
        "$n.ordinaryForeignPassiveTaxEur"
      ]
    },
    {
      "id": "foreignPassiveTaxEur",
      "op": "math.add",
      "args": [
        "$n.foreignPassiveTaxCond",
        "$p.zero"
      ]
    },
    {
      "id": "perPersonPension",
      "op": "math.divRound",
      "args": [
        "$n.guardForeignPension",
        "$n.divisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "pensionIrsPerPerson",
      "op": "tier.progressive",
      "args": [
        "$n.perPersonPension",
        "$p.irsBrackets2026"
      ],
      "thresholdScale": "$p.hundred",
      "rateDenominator": "10000",
      "roundAt": "perTier",
      "rounding": "HALF_UP"
    },
    {
      "id": "pensionSolPerPerson",
      "op": "tier.progressive",
      "args": [
        "$n.perPersonPension",
        "$p.solidarityBrackets2026"
      ],
      "thresholdScale": "$p.hundred",
      "rateDenominator": "10000",
      "roundAt": "perTier",
      "rounding": "HALF_UP"
    },
    {
      "id": "pensionTaxPerPerson",
      "op": "math.add",
      "args": [
        "$n.pensionIrsPerPerson",
        "$n.pensionSolPerPerson"
      ]
    },
    {
      "id": "foreignPensionTaxEur",
      "op": "math.mul",
      "args": [
        "$n.pensionTaxPerPerson",
        "$n.divisor"
      ]
    },
    {
      "id": "ordinaryProgBase",
      "op": "math.add",
      "args": [
        "$n.guardPtIncome",
        "$n.guardForeignPension"
      ]
    },
    {
      "id": "perPersonOrdBase",
      "op": "math.divRound",
      "args": [
        "$n.ordinaryProgBase",
        "$n.divisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ordIrsPerPerson",
      "op": "tier.progressive",
      "args": [
        "$n.perPersonOrdBase",
        "$p.irsBrackets2026"
      ],
      "thresholdScale": "$p.hundred",
      "rateDenominator": "10000",
      "roundAt": "perTier",
      "rounding": "HALF_UP"
    },
    {
      "id": "ordSolPerPerson",
      "op": "tier.progressive",
      "args": [
        "$n.perPersonOrdBase",
        "$p.solidarityBrackets2026"
      ],
      "thresholdScale": "$p.hundred",
      "rateDenominator": "10000",
      "roundAt": "perTier",
      "rounding": "HALF_UP"
    },
    {
      "id": "ordinaryProgressiveIrsEur",
      "op": "math.mul",
      "args": [
        "$n.ordIrsPerPerson",
        "$n.divisor"
      ]
    },
    {
      "id": "ordinarySolidarityEur",
      "op": "math.mul",
      "args": [
        "$n.ordSolPerPerson",
        "$n.divisor"
      ]
    },
    {
      "id": "ordProgPlusSol",
      "op": "math.add",
      "args": [
        "$n.ordinaryProgressiveIrsEur",
        "$n.ordinarySolidarityEur"
      ]
    },
    {
      "id": "ordinaryTotalTaxEur",
      "op": "math.add",
      "args": [
        "$n.ordProgPlusSol",
        "$n.ordinaryForeignPassiveTaxEur"
      ]
    },
    {
      "id": "ificiPtPlusPassive",
      "op": "math.add",
      "args": [
        "$n.ptFlatIrsEur",
        "$n.foreignPassiveTaxEur"
      ]
    },
    {
      "id": "ificiEligibleTotalTax",
      "op": "math.add",
      "args": [
        "$n.ificiPtPlusPassive",
        "$n.foreignPensionTaxEur"
      ]
    },
    {
      "id": "ificiTotalTaxEur",
      "op": "logic.if",
      "args": [
        "$n.eligible",
        "$n.ificiEligibleTotalTax",
        "$n.ordinaryTotalTaxEur"
      ]
    },
    {
      "id": "ptPlusPassiveGross",
      "op": "math.add",
      "args": [
        "$n.guardPtIncome",
        "$n.guardForeignPassive"
      ]
    },
    {
      "id": "totalGrossEur",
      "op": "math.add",
      "args": [
        "$n.ptPlusPassiveGross",
        "$n.guardForeignPension"
      ]
    },
    {
      "id": "ificiNetEur",
      "op": "math.sub",
      "args": [
        "$n.totalGrossEur",
        "$n.ificiTotalTaxEur"
      ]
    },
    {
      "id": "ordinaryNetEur",
      "op": "math.sub",
      "args": [
        "$n.totalGrossEur",
        "$n.ordinaryTotalTaxEur"
      ]
    },
    {
      "id": "rawSavingsEur",
      "op": "math.sub",
      "args": [
        "$n.ordinaryTotalTaxEur",
        "$n.ificiTotalTaxEur"
      ]
    },
    {
      "id": "annualSavingsCond",
      "op": "logic.if",
      "args": [
        "$n.eligible",
        "$n.rawSavingsEur",
        "$p.zero"
      ]
    },
    {
      "id": "annualSavingsEur",
      "op": "math.add",
      "args": [
        "$n.annualSavingsCond",
        "$p.zero"
      ]
    },
    {
      "id": "tenYearSavingsEur",
      "op": "math.mul",
      "args": [
        "$n.annualSavingsEur",
        "$p.ten"
      ]
    }
  ],
  "outputs": [
    {
      "id": "eligible",
      "ref": "$n.eligible",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "pensionExempt",
      "ref": "$n.pensionExempt",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "ificiDurationYears",
      "ref": "$n.ificiDurationYears",
      "type": "integer",
      "primary": false
    },
    {
      "id": "totalGrossEur",
      "ref": "$n.totalGrossEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "ptFlatIrsEur",
      "ref": "$n.ptFlatIrsEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "foreignPassiveTaxEur",
      "ref": "$n.foreignPassiveTaxEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "foreignPensionTaxEur",
      "ref": "$n.foreignPensionTaxEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "ificiTotalTaxEur",
      "ref": "$n.ificiTotalTaxEur",
      "type": "money",
      "primary": true
    },
    {
      "id": "ificiNetEur",
      "ref": "$n.ificiNetEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "ordinaryProgressiveIrsEur",
      "ref": "$n.ordinaryProgressiveIrsEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "ordinarySolidarityEur",
      "ref": "$n.ordinarySolidarityEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "ordinaryForeignPassiveTaxEur",
      "ref": "$n.ordinaryForeignPassiveTaxEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "ordinaryTotalTaxEur",
      "ref": "$n.ordinaryTotalTaxEur",
      "type": "money",
      "primary": true
    },
    {
      "id": "ordinaryNetEur",
      "ref": "$n.ordinaryNetEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualSavingsEur",
      "ref": "$n.annualSavingsEur",
      "type": "money",
      "primary": true
    },
    {
      "id": "tenYearSavingsEur",
      "ref": "$n.tenYearSavingsEur",
      "type": "money",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
