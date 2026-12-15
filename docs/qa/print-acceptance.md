# Round 18 L6 — print and font acceptance

**Baseline:** `main` at `3b84c4a69ca461f1b775f09f84555efe41a394c8`  
**Measured:** 2026-12-15, local Chromium/Playwright; app served from the repository root over HTTP.

## Font check

**Pass.** The computed `body` font-family is `"Phetsarath OT", Phetsarath, "Saysettha OT", "Noto Sans Lao", "Lao UI", system-ui, sans-serif`; `document.fonts.check('16px "Phetsarath OT"')` returned `true`, the Phetsarath OT face reported `loaded`, and `assets/fonts/PhetsarathOT.ttf` returned HTTP **200**.

## Print measurements

Each module tab was opened in the app, then Chromium print media was applied and the page was printed to PDF. `pdfinfo` reported three A4 portrait pages for each tab; extracted PDF text was empty for all four. The module's visible sheet is not the `.tnld-paper` element selected by `paper.css`'s print rule, so the rule hides the entire document as well as the app chrome. Thus “paper only” here means no app chrome is visible, but the paper content is also missing (blank output). No Lao characters were present in the printed output to assess clipping or wrapping.

| Tab | Paper size and orientation | Pages | Form, buttons, or app chrome on paper? | Lao text clipped, wrapped wrongly, or empty boxes? |
|---|---|---:|---|---|
| Cargo Receipt | A4 portrait | 3 (blank) | No; output is blank, including the form | N/A — no Lao text printed; output is blank |
| invoice/PVO | A4 portrait | 3 (blank) | No; output is blank, including the form | N/A — no Lao text printed; output is blank |
| Manual Inv | A4 portrait | 3 (blank) | No; output is blank, including the form | N/A — no Lao text printed; output is blank |
| HO | A4 portrait (expected landscape; not applied) | 3 (blank) | No; output is blank, including the form | N/A — no Lao text printed; output is blank |

**Result: FAIL** against the Pass rule below. The baseline does not print the document sheets, and HO does not select landscape. These are measurements only; no application or stylesheet files were changed.

**Print-media screenshot:** [Blank baseline output (no document sheet or app chrome)](https://private-us-east-1.manuscdn.com/user_upload_by_module/session_file/310519664078062094/ERlALcepcQHHxcly.png?Expires=1797911771&Signature=KmPl-C6zaae7VRi0JQWcKoOFmbhi32oT7DE~tPFUUSSW5x1yRAsE14VtvAW7b0s4f3MJ1gxMlM6DQ8tFDdCsona1ylKtkSse0ocgKQ9FgD2T64dXkSqz~n4xoo~16vRTc73NV~ehoSLrHsUrbz7iSP9Su6Tesl6j5aoUqXEMk907nhPjaksrZs~m65cuiMmAQgFuye0Wu31fZm0TivHNClkGJV1qDlb~iEdS2zU7bewecWSdQchWoM0VmwLLU-T3TEZXM~zfZRgFKdnw36zDg2Tp1oPx4z-XJJebxAzkKk85QMwLYS6N904KuJPZ-8Ui0CFzYI4h6u2EXu0bugsKQQ__&Key-Pair-Id=K10M74EMLURLMC). It records the failed baseline; it is not evidence of a passing document-paper preview.

## Repeat these exact steps after the builds land

1. Check out the build under test and serve the repository root over HTTP (for example, `python3 -m http.server 4173`), then open `http://127.0.0.1:4173/` in Chromium.
2. In DevTools Console, run `getComputedStyle(document.body).fontFamily`, `document.fonts.check('16px "Phetsarath OT"')`, and `performance.getEntriesByType('resource').filter(x => x.name.endsWith('/assets/fonts/PhetsarathOT.ttf')).map(x => x.responseStatus)`. Confirm Phetsarath OT is the computed first family, the font check is true, and the resource status is 200.
3. For each of Cargo Receipt, invoice/PVO, Manual Inv, and HO, click its tab, wait for the sheet to render, then open the browser print preview (Ctrl+P / Cmd+P). Record the selected paper size, orientation, and preview page count. Inspect every page for the document, controls, app shell, and Lao glyphs; zoom in enough to check clipping, bad wrapping, and missing-glyph boxes. Close preview before switching to the next tab.
4. Record the outcomes in this table and retain a screenshot of a preview that shows the document paper without app chrome.

## Pass rule

Pass only when Cargo Receipt, invoice/PVO, and Manual Inv each print on **A4 portrait**, HO prints on **A4 landscape**, every document is exactly **one page**, the paper contains **only the document** (no buttons or app chrome), and **no Lao text is clipped, wrapped wrongly, or rendered as empty boxes**. The Phetsarath OT face must also resolve and its font asset must return HTTP 200.
