# HANDOFF — pt-nhr-ifici

- **Status**: `PUBLISHED_UPGRADED` (`v002`, pushed to `origin/main` on GitHub Pages: https://peterkuo.github.io/pt-nhr-ifici/)
- **Updated**: `2026-12-31`
- **Shell**: `calculator-kit v1.2` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: `docs/LAW-SPEC.md` — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS; EBF Art. 58.º-A 2026, 5-year prior non-residency guard, qualifying activity guard, 20% flat IRS on qualifying PT Cat A/B income, 0% non-blacklisted foreign passive exemption, progressive 2026 IRS on foreign pensions with `pensionExempt=false`)
- **Oracles**: 34 independent hand-calculated Oracles + 9 R230 probes (`tools/oracles/compact.json` → `tools/oracles/index.json` + `tools/r230-probes.json`)
- **Test Profile**: [tools/test-profile.json](../tools/test-profile.json) (`R219 confirmed v002`)
- **Hard Gates**: All 8/8 gates PASS via `run-all-gates.mjs pt-nhr-ifici` (`stability-lint` 0 errors / 0 warnings, CDP `validMetrics: true`, `overflow: false`)
- **Independent Jury 2.2 Audit**: **97 / 100 PASS** (Round 1, 0 P0 / 0 P1 / 2 P2)
