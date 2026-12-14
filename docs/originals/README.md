# Round 18: the real documents (source of truth)

Every document module must reproduce the Owner's real paper 100 percent: same lines, same order,
same Lao and English labels, same table rows and columns. These files were extracted from the
Owner's own files, so they are the reference. Do not add a line that is not here and do not drop one.

| File | Original | Used by |
|---|---|---|
| `cargo-irpc.md` | `Desktop\111\2026 Cargo\Cargo Reciept  IRPC.doc` | Cargo Receipt IRPC |
| `cargo-bsrc.md` | `Desktop\111\2026 Cargo\Cargo Reciept BSRC.doc` | Cargo Receipt BSRC |
| `cargo-ptt.md` | `Desktop\111\2026 Cargo\Cargo Reciept PTT.doc` | Cargo Receipt PTT |
| `cargo-sprc.md` | `Desktop\111\2026 Cargo\Cargo Reciept SPRC.doc` | Cargo Receipt SPRC |
| `invoice-form.md` | sheet `Sheet1` of `Copy of ...and TNLD PVO Bill Of Loading Form.xls` | ໃບຈ່າຍນ້ຳມັນອອກສາງ |
| `pvo-bill-of-loading.md` | sheet `PVO Bill Of Loading Sample` of the same workbook | TNLD PVO Bill of Loading |
| `manual-inv.md` | `Desktop\111\Manual Inv 30.09.19.docx` | Manual Inv |
| `ho.md` | `Desktop\111\HO 02.09.2026.xls` | HO ລາຍເດືອນ |

## How to read these files

- Word documents: `## PARAGRAPHS` lists the printed lines in order. A trailing `|` marks a table
  cell boundary. `## TABLE n` gives the grid (rows x cols). `## HEADER` / `## FOOTER` print on every
  page.
- Spreadsheets: `R<row> | C<col>=<text>` is the printed value at that cell, so the row and column
  order is the paper order. Empty cells are simply absent.

## Design rules for this round

1. Font: `Phetsarath OT` everywhere, screen and paper. `paper.css` already loads it as
   `var(--font-doc)` from `assets/fonts/PhetsarathOT.ttf`. No other display font.
2. Paper: the document lives in `<div class="tnld-paper">` (A4, white, real borders). The entry form
   sits beside it (right on wide screens, below on mobile). The document is output only.
3. Print: one button `ພິມເອກະສານ` calling `window.print()`. `paper.css` hides everything except
   `.tnld-paper` in print. A4 portrait, no cut line, no form or button on paper.
4. Never invent a value. A field the Owner has not typed stays an empty cell in the document (or a
   neutral dash), never a made-up number, price or name. Values that come from the typed data are
   recalculated with the module's own rules.
5. One lane owns one file. Do not touch another module's file, `app.js`, `index.html` or
   `styles.css`.
