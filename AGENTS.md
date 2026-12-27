# pt-nhr-ifici 專案規則

此為獨立的 GitHub Pages Web App，屬 **(A) 類硬法規／硬格式地區限定 App**（`data-region="PT"`，Portugal）。先讀全域指示指定的共用庫，或相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

## 本專案特有需求

- **地區與法規範圍（`data-region="PT"`）**：僅適用葡萄牙大陸（Portugal Continental）2025–2026 年度個人所得稅制比較——**IFICI / NHR 2.0**（Art. 58.º-A EBF、Portaria n.º 352/2024/1，合資格科技／研發／新創受僱及自僱所得 **20%** 單一稅率，非黑名單海外被動所得免稅）對比**一般累進 IRS**（CIRS Art. 68.º 九級稅率、Art. 25.º 特定扣除／Cat. B 75% 係數、Art. 68.º-A 團結附加稅 2.5%/5%、Segurança Social 11% / 21.4% 社保與海外被動所得 28% 分離課稅）。
- **語系與頂列（R127）**：`v001 · Beta` 期採雙語 `[pt, en]`（首選不支援回退 `en`），`#language` 收進「？」彈窗頂端，`<header>` 維持手機 `390×844` 單行 `44px`；轉正式版摘 `Beta` 前須補齊全 18 語系 UI。
- **法規元資料與免責（R130）**：`calc.js` 導出凍結常數 `LAW_META`（`region: 'PT'`, `taxYear: '2025-2026'`, `reviewDue: '2027-01-01'`）；超過 `reviewDue` 顯示低調黃色警示條並保持開放試算；結果區旁與「？」內齊備免責三要素。
- **運算與防線標準（R132 / R161 / R170）**：全部金額以整數歐分運算確保 `net + totalTax + ss === totalGross` 零尾差；`style.css` 採 `@media screen` 版 R105 確保任意分頁可直印 A4 報表。
- **版本與交付**：每次修改後執行 `node tools/prepare-preview.mjs`、`node --test tools/verify.mjs`、`node ../webapp-kit/tools/stability-lint.mjs . --strict` 與 `node ../webapp-kit/tools/stability-smoke.mjs .`。首發僅本機提交與登記 Local 清單，統一交由「GH 發布員」建倉、推送與上架。
