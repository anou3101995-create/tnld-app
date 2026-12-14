# TNLD app: module contract (round 17)

Every document module is one file and one screen. The shell (L4) is the only place that
mounts modules and the only file allowed to edit `index.html`.

## File ownership (do not edit a file that is not yours)

| Lane | Files it may create or edit |
|---|---|
| L1 Cargo Receipt | `modules/cargo-receipt.js`, `docs/cargo-receipt.md` |
| L2 Invoice + PVO | `modules/invoice-pvo.js`, `docs/invoice-pvo.md` |
| L3 Manual Inv | `modules/manual-inv.js`, `docs/manual-inv.md` |
| L4 Shell + report | `index.html`, `modules/store.js`, `modules/report.js`, `docs/shell.md` |
| L5 Patterns | `docs/patterns/*.md` only (no code) |
| L6 QA | `docs/qa-round17.md` only (no code) |

Shared read only: `app.js`, `styles.css`, `xlsx.mini.min.js`, `docs/module-contract.md`,
`modules/store.js` (L1-L3 read the API below, only L4 edits the file).

## Module shape

A module registers itself on load, it never touches the shell DOM directly:

```js
(function () {
  'use strict';

  function mount(root) {
    // root is an empty <div class="screen-body"> owned this module.
    // Render the whole screen here with document.createElement.
  }

  function unmount() {
    // optional: remove listeners, keep drafts if needed
  }

  window.TNLD_MODULES = window.TNLD_MODULES || [];
  window.TNLD_MODULES.push({
    id: 'cargo',            // short id, also the data-store kind when it has one
    label: 'Cargo Receipt', // Lao label shown on the tab
    storeKind: 'cargo',     // 'cargo' | 'invoice' | 'manual' or null
    mount: mount,
    unmount: unmount
  });
})();
```

Rules:

1. No global variable except the `window.TNLD_MODULES` push.
2. Styles: inject one `<style>` element with a scope class prefix `.mod-cargo`, `.mod-invoice`,
   `.mod-manual`. Never edit `styles.css`. Match the existing look: white cards, 1px neutral
   border, 8-10px radius, body text 15-16px, plain text tabs, no gradients, no dark panels.
3. Numbers: format with `Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })`.
   Units are written next to the number (ລິດ, ₭, %).
4. Never invent a value. A missing input stays blank, the computed cell shows a chip
   `ຂາດ` (amber, solid fill, bold white text, 8px radius) and the row is listed in a small
   "ຂໍ້ມູນຂາດ" block at the bottom of the screen.
5. Every computed field carries `title="ສູດ: ..."` so the owner can see how it was reached.
6. Persist through `window.TNLDStore` with the module's own kind. One document = one sheet
   of paper (one receipt, one invoice, one manual invoice). List saved documents above the
   form, newest first, with open / duplicate / delete.
7. Zero network calls. No CDN. `window.XLSX` (SheetJS mini) is available if a module needs to
   export; ask L4 before adding a lib.
8. Lao UI text, English field ids. Dates are typed and stored as `d.m.yyyy` strings, plus a
   `dateISO` field for sorting.

## Calculation rules already agreed

- 15°C litres of a delivery = 30°C litres − ((temp °C − 15) × coefficient), coefficients:
  REGULAR 0.00119, DIESEL 0.00083, GASOIL 0.00084 per °C per litre.
- Loss/gain of a load = received litres 30°C − loaded litres 30°C; percent = loss / loaded × 100.
- VAT and unit prices are typed by the owner, never guessed. The default VAT rate field is
  editable and labelled; do not hardcode a rate.
- Compartment level (mm) becomes litres only through the tank table of that compartment.
  If the table is not known, the field stays manual and the module says so.

## Done means

- The screen opens from the shell tab, saves to `TNLDStore`, reloads its saved document.
- Numbers checked against one real example from `docs/patterns/` (L6 re-checks).
- Works at 390px and 1440px with no horizontal scroll.
- `docs/<module>.md` lists every field, every formula and the example values used.
