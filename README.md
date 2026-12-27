# PT IFICI 20% vs IRS Calc

An offline, zero-dependency Portugal (`PT`) tax comparison calculator (**v001 · Beta**) comparing **IFICI / NHR 2.0** (Art. 58.º-A EBF · 20% flat rate on qualifying tech, R&D, and startup income) against **Ordinary Progressive IRS** (2025–2026 Mainland brackets, Art. 25.º specific deduction / Cat. B 75% simplified coefficient, Art. 68.º-A solidarity surcharge, optional Segurança Social, and foreign passive income exemption).

All calculations run 100% locally in integer Euro cents with zero network requests and zero tracking of user inputs.

## Key Features

- **2025 & 2026 Mainland PT Brackets**: Includes Lei n.º 55-A/2025 (2025) and OE 2026 / DL n.º 212/2026 (2026) 9-tier progressive brackets, plus exact IAS-based Art. 25.º floors (€4,462.15 in 2025; €4,587.09 in 2026).
- **Category A & Category B**: Supports dependent employment (11% Segurança Social) and independent simplified regime (75% taxable coefficient, 21.4% SS on 70% capped at 12×IAS/month), plus Single vs Joint (`×2`) filing status.
- **10-Year Advantage & Breakdown**: Instant annual, monthly, and 10-year net comparison, effective tax burden bars, 9-bracket marginal breakdown, A4 print view, and stateless URL `#hash` sharing.
- **Bilingual & Offline-Ready**: Portuguese (`pt`) and English (`en`) UI during Beta, downloadable single-file `offline.html`, and Service Worker caching.

## Page Views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/pt-nhr-ifici/`. It excludes URL parameters, fragments, user input, and offline launches.

## Development & Verification

Use Node.js 22.15+ or 24+ and Git from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and License

Written under the pen name TaiOne.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
