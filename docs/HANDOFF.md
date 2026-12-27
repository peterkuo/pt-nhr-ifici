# pt-nhr-ifici 接手紀錄

## 專案定位與發布狀態

- **專案類型**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 `data-region="PT"`（Portugal）。
- **版本狀態**：`v001 · Beta`（`version.js` = `v001`）。
- **目前交付階段**：已完成本機開發、全套硬防線、獨立唯讀評審團 2.1 驗收與 P2 打磨重驗；**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（本次依 GH 單線解耦規範僅做乾淨本機 commit 與登記 Local 清單，未建倉／未推送）。

## 施工前查核與法規基準

- **法規來源 (`LAW_META`)**：`region: 'PT'`、`taxYear: '2025-2026'`、`effectiveFrom: '2025-01-01'`、`reviewDue: '2027-01-01'`、`authority: 'Autoridade Tributária e Aduaneira (AT) · CIRS Art. 68.º / 68.º-A & EBF Art. 58.º-A'`、`officialUrl: 'https://www.portaldasfinancas.gov.pt/'`。
- **語系豁免與頂列（R127）**：Beta 期 UI 採雙語 `[pt, en]`（非支援首選語系回退 `en`），`#language` 收進「？」彈窗頂端，手機 `390×844` `<header>` 實測 `44px`（單行 `≤ 56px`）；`tools/directory-names.json` 已填齊全部 18 語系在地名稱。轉正式版摘 `Beta` 前須補齊全 18 語系 UI 與假人驗貨。
- **導流與隱私（R110 / R053）**：`#moreApps` 僅置於「？」彈窗底部並通過 `offline.html` 白名單；`#shareBtn` 置於主頁結果區，分享一行試算結論與純 `#hash` 無狀態參數，不經過伺服器。

## 驗收與評審團 2.1 紀錄

- **自動化硬防線（最終修改後重跑全綠）**：
  - `node tools/prepare-preview.mjs`：產出 `v001` 與同步 `offline.html`。
  - `node --test tools/verify.mjs`：**20 / 20 pass**（含 `LAW_META`、`isLawReviewDue`、2025/2026 9 級稅率與零尾差歐分守恆測試、雙語回退、18 語 `directory-names.json`、SW 與離線白名單、無孤兒控件）。
  - `node ../webapp-kit/tools/stability-lint.mjs . --strict`：**0 error(s), 0 warn(s)**。
  - `node ../webapp-kit/tools/stability-smoke.mjs .`：**8 / 8 gates pass**。
- **雙端無頭實機量測（隔離 Context，CDP 禁下載）**：
  - 桌機 `1280×800`：`shRatio = 1`（`800px` 一屏收盡）、`overflowX = 0`、`headerHeight = 44px`。
  - 手機 `390×844`：`Compare` 分頁 `shRatio = 1.46`、`Options` `shRatio = 1`、`Brackets & A4` `shRatio = 1`，全分頁 `overflowX = 0`、`<header>` `44px`。
- **評審團 2.1 獨立唯讀審查結果**：**93 / 100（Pass，零 P0 / 零 P1）**，六項底線（R105 / R110 / R099 / R053 / R127 / R130）全數 Pass；會後已順手將 3 項 P2 建議（零／負省稅語意與 `onchange` 夾限同步、手機 `Brackets & A4` 分頁鎖定展開防誤收合與縮小頂列換行間距、「？」標題列 Sticky 與 `#toastUndo` 44px 熱區）全數修繕並重跑硬防線與截圖覆核。
- **待實測項目**：實機 iPhone Safari / iPadOS / Android Chrome 主畫面安裝與離線單檔重開待正式站 Pages 上線後由發布／實機流程補充驗證。

## 公開清單 18 語系一句話自然簡介草稿（R040）

- `en`: Compare Portugal IFICI (NHR 2.0) 20% flat tax vs 2025–2026 progressive IRS, solidarity surcharge & social security offline.
- `zh-TW`: 葡萄牙適用：離線試算 IFICI (NHR 2.0) 20% 單一稅率與 2025–2026 一般累進 IRS 稅後實拿與十年省稅差異。
- `zh-CN`: 葡萄牙适用：离线对比 IFICI (NHR 2.0) 20% 单一税率与 2025–2026 一般累进 IRS 税后实得及十年省税额度。
- `ja`: ポルトガル向け：IFICI（NHR 2.0）20%一律税と2025〜2026年累進IRS・社会保障の手取り額をオフラインで比較試算。
- `ko`: 포르투갈 전용: IFICI(NHR 2.0) 20% 단일세율과 2025~2026년 누진 IRS 및 사회보장 세후 실수령액을 오프라인으로 비교합니다.
- `es`: Para Portugal: compara sin conexión el tipo fijo del 20% (IFICI / NHR 2.0) frente al IRS progresivo 2025–2026 y Seguridad Social.
- `pt`: Para Portugal Continental: compare offline a taxa fixa de 20% do IFICI (NHR 2.0) com o IRS progressivo 2025–2026 e Segurança Social.
- `fr`: Pour le Portugal : comparez hors ligne le taux forfaitaire de 20 % (IFICI / NHR 2.0) à l'IRS progressif 2025–2026 et à la Sécurité sociale.
- `de`: Für Portugal: Vergleichen Sie offline 20 % IFICI-Pauschalsteuer (NHR 2.0) mit regulärer progressiver IRS 2025–2026 und Sozialabgaben.
- `it`: Per il Portogallo: confronta offline l'aliquota fissa del 20% (IFICI / NHR 2.0) con l'IRS progressiva 2025–2026 e la previdenza sociale.
- `ru`: Для Португалии: офлайн-сравнение плоской ставки 20% IFICI (NHR 2.0) с прогрессивным IRS 2025–2026 и соцвзносами.
- `tr`: Portekiz için: %20 IFICI (NHR 2.0) sabit vergisi ile 2025–2026 kademeli IRS ve sosyal güvenlik kesintilerini çevrimdışı karşılaştırın.
- `ar`: للبرتغال: قارن دون اتصال بين ضريبة IFICI الثابتة 20% وضريبة الدخل التصاعدية IRS لعامي 2025–2026 والضمان الاجتماعي.
- `hi`: पुर्तगाल के लिए: IFICI (NHR 2.0) 20% फ्लैट टैक्स बनाम 2025–2026 प्रगतिशील IRS और सामाजिक सुरक्षा की ऑफ़लाइन तुलना करें।
- `bn`: পর্তুগালের জন্য: IFICI (NHR 2.0) ২০% ফ্ল্যাট ট্যাক্সের সাথে ২০২৫–২০২৬ প্রগতিশীল IRS ও সামাজিক নিরাপত্তার অফলাইন তুলনা করুন।
- `id`: Khusus Portugal: bandingkan tarif datar 20% IFICI (NHR 2.0) dengan IRS progresif 2025–2026 dan jaminan sosial secara offline.
- `vi`: Dành cho Bồ Đào Nha: so sánh ngoại tuyến thuế suất cố định 20% IFICI (NHR 2.0) với IRS lũy tiến 2025–2026 và bảo hiểm xã hội.
- `th`: สำหรับโปรตุเกส: เปรียบเทียบภาษีอัตราคงที่ 20% IFICI (NHR 2.0) กับภาษีอัตราก้าวหน้า IRS ปี 2025–2026 และประกันสังคมแบบออฟไลน์

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T19:05:05.778Z
- **GitHub 儲存庫**：https://github.com/peterkuo/pt-nhr-ifici（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/pt-nhr-ifici/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs pt-nhr-ifici --sync --queue` 投遞至 `webApps` 待合批收錄。
