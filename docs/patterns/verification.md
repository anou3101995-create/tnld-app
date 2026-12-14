# L5 pattern verification

## Result

The six expected baseline pattern notes are not present on `main` or on the requested branch at the start of this round:

- `docs/patterns/irpc.md`
- `docs/patterns/bsrc.md`
- `docs/patterns/ptt.md`
- `docs/patterns/sprc.md`
- `docs/patterns/pvo.md`
- `docs/patterns/manual-inv.md`

I therefore could not perform the requested field-by-field comparison against a pattern file, and I made no guessed field, unit, column-order, or example-number changes. No source-code files were changed.

## Drive evidence

Drive was opened in the profile signed in as `anoulooo132@gmail.com`. Each requested original was found and opened in Drive's preview/editor. The dates below are the Drive `mtime` displayed in the search results, not a newly inferred document date.

| Pattern | Drive original | Drive `mtime` | Observation |
|---|---|---:|---|
| IRPC | `Cargo Reciept  IRPC.doc` | Dec 10 | Opens in Google Docs as a Word `.DOC` file. The preview is available, but the document canvas does not expose reliable field text through the browser extraction. |
| BSRC | `Cargo Reciept BSRC.doc` | Oct 12 | Opens in Google Docs as a Word `.DOC` file. The preview is available, but the document canvas does not expose reliable field text through the browser extraction. |
| PTT | `Cargo Reciept PTT.doc` | Dec 11 | Opens in Google Docs as a Word `.DOC` file. The preview is available, but the document canvas does not expose reliable field text through the browser extraction. |
| SPRC | `Cargo Reciept SPRC.doc` | Dec 10 | Opens in Google Docs as a Word `.DOC` file. The preview is available, but the document canvas does not expose reliable field text through the browser extraction. |
| PVO | `ໃບຈ່າຍນ້ຳມັນອອກສາງand TNLD PVO Bill Of Loading Form.xls` | Dec 13 | Opens in Google Sheets as an Excel `.XLS` workbook. Visible workbook tabs include `XKH PHAN VU`, `XKH PLL`, `S`, `PBM.2`, `PBM`, `STATION`, `STATION (2)`, `Ranning number`, `PTT-LAO`, `Sheet6`, `Sheet12`, and `Sheet13`. The visible `XKH PHAN VU` sheet shows a Stock Outbound form with Doc No `7495`, Date `14.11.26`, Sale Order No. `TNL/248`, and columns `Sr`, `Description`, `Qty`, `Unit`, `Price W/o VAT`, `Amount`; example descriptions include Gasoline and Diesel, with a visible `45,000` value. These are source observations only, not comparison fixes. |
| Manual Inv | `Manual Inv 30.09.19.docx` | Nov 25 | Opens in Google Docs as a Word `.DOCX` file. The preview is available, but the document canvas does not expose reliable field text through the browser extraction. |

## Mismatches found and fixed

None. A mismatch requires both the Drive original and its corresponding repository pattern note. The corresponding repository notes are absent, so changing or creating their contents from partial previews would violate the packet's “do not guess” rule.

## What the owner must still supply

1. Restore or provide the six missing baseline notes under `docs/patterns/` so they can be compared field by field.
2. Confirm the intended active/source sheet for the PVO workbook; it contains multiple sheets and the visible sheet is `XKH PHAN VU`.
3. Provide an export or readable scan/text extraction for the four Word receipts and Manual Inv if exact fields, column order, units, and example numbers must be verified. The Drive previews opened successfully, but their editable canvas text was not available to the browser's extracted document text.
4. Confirm whether any of the original receipts are intended to be treated as blank forms; this was not inferred from the previews.

## Open questions

- Where are the six repository pattern baselines that the packet says were already written?
- Should the PVO comparison use only `XKH PHAN VU`, or another workbook tab as the canonical source?
- Can the owner provide readable exports/screenshots for exact field-level verification of the Word-form documents?
- Which examples, if any, are authoritative when a source has multiple filled examples or a blank form?
