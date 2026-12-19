# ນຳເຂົ້າ / ສົ່ງອອກ (io module)

Round 18: one screen for Excel export, Excel import, PDF print and an empty template per document.

## Files

| File | What it does |
|---|---|
| `modules/io.js` | the whole screen: four cards (Cargo Receipt, ໃບຈ່າຍ / PVO, Manual Inv, HO), each with ສົ່ງອອກ Excel, PDF / ພິມ, ນຳເຂົ້າ Excel, ແບບຟອມ |
| `index.html` | one tab button, one `#screen-io` section, one `<script src="modules/io.js">` |

No other file is touched. The module reads and writes only through `window.TNLDStore`, so store keys stay as they are.

## Export

- **Excel**: `XLSX.utils.json_to_sheet` on `TNLDStore.list(kind)`, one sheet per document kind, file
  `tnld-<kind>-<yyyymmdd-hhmm>.xlsx`. Column headers are the store keys.
- **PDF**: opens the document tab and calls the browser print, which uses the shared print rules in
  `paper.css` (A4, Phetsarath OT). Cargo Receipt, ໃບຈ່າຍ/PVO and Manual Inv print portrait, HO prints
  landscape, one page each.
- **ແບບຟອມ**: downloads a one-row sheet with the same headers, so an operator can fill it and import it back.

## Import

1. Pick a `.xlsx` / `.xls` / `.csv` file.
2. The first sheet is read with `sheet_to_json` (empty cells stay empty).
3. A cell that is a plain number (`1000`, `20000.5`) becomes a number, everything else stays text.
4. A fully empty row is skipped and counted.
5. Each remaining row is saved with `TNLDStore.save(kind, row)`. Rows that fail are listed by row number.
6. The result line shows rows imported, rows skipped, and the first errors.

No value is invented: a blank cell stays blank in the stored document.

## Checked

- A real workbook was built in the browser, pushed through the file input, and read back from the store:
  `{id:'io-test-1', docNo:'TEST-1', customer:'ບໍລິສັດ ທົດສອບ', qty:'1000', price:'20000', note:''}` came back as
  `qty: 1000`, `price: 20000`, Lao text intact, `note: ''`.
- Export of the same kind ran without an error and reported one document written.
