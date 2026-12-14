# TNLD shell and combined report

## Tab order

The original delivery tabs remain unchanged and in their original order. The added tabs follow them: Cargo Receipt, ໃບຈ່າຍ / PVO, Manual Inv, then the combined document report.

## Module lifecycle

Each document module registers one object in `window.TNLD_MODULES` with `id`, `label`, `storeKind`, `mount(root)`, and optionally `unmount()`, following `docs/module-contract.md`. The shell calls `mount` the first time its tab opens and retains the root DOM while hidden. Switching to a different shell module calls the previous module's `unmount`. A missing/unavailable module displays the red Lao note `ໂມດູນນີ້ຍັງບໍ່ພ້ອມ`; this failure is isolated to that tab.

## Adding a fifth document module

1. Add its source file under `modules/` and register its contract-compliant object on load. Do not edit `styles.css`; use a unique module-scoped style prefix.
2. Add a tab and a corresponding hidden screen containing an empty `.screen-body` in `index.html`.
3. Load the file after `app.js` in the script list, map its id to its screen/root in the shell lifecycle handler, and keep its kind in `TNLDStore.KINDS` only through an explicitly coordinated store change.
4. Verify both successful mounting and the missing-file fallback at narrow and wide viewports.

## Backup format

`TNLDStore.exportAll()` returns a JSON string containing `{ version: 1, exportedAt, documents, rows }`. `documents` maps each of `cargo`, `invoice`, and `manual` to its array of records. `rows` contains the existing `tnld.rows.v1` delivery rows. `TNLDStore.importAll(json)` accepts that JSON string (or its parsed object), validates all three document arrays and the delivery row array before writing them, then notifies document-store subscribers. Data remains in local browser storage; this feature makes no network calls.
