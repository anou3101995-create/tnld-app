# Cargo Receipt module

File: `modules/cargo-receipt.js`. Store kind: `cargo`. Tab: Cargo Receipt.

## Depots

| Depot | Layout | Source |
|---|---|---|
| PTT (PHUTTHIPHONG) | header + 5 compartments (temp, litres observed, VCF, litres 30°C) + totals + delivery/invoice | `docs/patterns/ptt.md` (two real 10.12.2026 documents) |
| IRPC | header + line table (LOCATION, DESCRIPTION, mm, litres, Unit Price, Amount) | `docs/patterns/irpc.md` (columns only, no real receipt) |
| SPRC | level of loading, trucks of 5 compartments (truck, mm, litres) | `docs/patterns/sprc.md` (10 trucks x 5 structure only) |
| BSRC | generic receipt, permanent amber note that the layout is unverified | `docs/patterns/bsrc.md` |

## Fields

Header: doc no., date (d.m.yyyy), product (REGULAR/DIESEL/GASOIL), truck, origin, destination,
delivery no., invoice no. IRPC uses LOCATION + truck instead of origin/destination. SPRC uses
loading point and destination.

## Formulas (shown in `title="ສູດ: ..."` on the computed cells)

- litres 30°C = typed value, or litres observed × VCF when both are typed; otherwise blank + `ຂາດ`
- litres 15°C = litres 30°C − ((temp − 15) × coefficient × litres 30°C)
- coefficients: REGULAR 0.00119, DIESEL 0.00083, GASOIL 0.00084 (per °C per litre)
- truck total and document total = sums of the compartment values
- IRPC line amount = litres × unit price, only when both typed
- loss/gain = document total 30°C − typed loaded litres 30°C; percent = loss ÷ loaded × 100

## Missing values

Any input left blank keeps its cell blank, the row is listed under the form with the field name,
and a saved document keeps the blank. No coefficient, price or litre value is invented.

## Example used for the check

Header of PP01 (10.12.2026): truck 74-6474, PHUTTHIPHONG → THANALENG, delivery 7016211811,
invoice 8804251541; PP02: truck 74-6476, delivery 7016211809, invoice 8804251345. Compartment
litres of the two papers were not transcribed, so the built-in example fills the header only.

## Unverified

- BSRC column set (no real receipt)
- IRPC header fields and prices (no real receipt, no price list)
- SPRC mm-to-litres tank table (not supplied)
