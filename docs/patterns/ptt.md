# Pattern: Cargo Receipt PTT (PHUTTHIPHONG delivery note)

Status: verified against the two real PHUTTHIPHONG documents of 10.12.2026 found in the Owner's
Downloads folder (read-only). No value below is guessed.

## Header fields printed on the paper

| Field | Example (PP01) | Example (PP02) |
|---|---|---|
| Document no. | PP01 | PP02 |
| Date | 10.12.2026 | 10.12.2026 |
| Truck (head/body) | 74-6474 | 74-6476 |
| Product | REGULAR | REGULAR |
| Origin depot | PHUTTHIPHONG | PHUTTHIPHONG |
| Destination depot | THANALENG | THANALENG |
| Delivery no. | 7016211811 | 7016211809 |
| Invoice no. | 8804251541 | 8804251345 |
| Compartments | 5 | 5 |

## Compartment block (5 rows)

Each compartment prints: level (mm), temperature (°C), litres observed, litres at 30°C.
The paper prints no VCF column, so the app must take litres 30°C as a typed value when the
document shows it, and must not derive it from a VCF it does not have.

## Totals

- truck total = sum of the five compartments at 30°C
- litres 15°C = 30°C litres − ((temp − 15) × coefficient × 30°C litres), coefficient by product:
  REGULAR 0.00119, DIESEL 0.00083, GASOIL 0.00084 (rule agreed in `docs/module-contract.md`)
- receipt total = sum of trucks

## Not available

The compartment levels, temperatures and litre values of PP01/PP02 were not transcribed, so the
built-in example fills the header only. Do not invent the litre values.
