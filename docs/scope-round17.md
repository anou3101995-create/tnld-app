# Round 17 scope: TNLD document app (one app, four modules)

Goal: the Owner types data once and every document calculates itself.

Repo: `https://github.com/anou3101995-create/tnld-app` (public, code only, no customer data).
Live copy for the Owner: GitHub Pages `main` branch (published after the merge).
Local team copy: `C:\Users\Lenovo\OpenBot\Shared\tnld-repo`.

## Modules (one file, one screen each)

| id | Screen (Lao label) | Source document | Lane |
|---|---|---|---|
| dashboard/entry/table/gaps/export (existing) | delivery records | TNLD daily sheets | kept as is |
| `cargo` | Cargo Receipt | Cargo Reciept IRPC / BSRC / PTT / SPRC | L1 |
| `invoice` | ໃບຈ່າຍ / PVO | ໃບຈ່າຍນ້ຳມັນອອກສາງ + TNLD PVO Bill Of Loading | L2 |
| `manual` | Manual Inv | Manual Inv 30.09.19 | L3 |
| shell + report | ພາບລວມລວມເອກະສານ | all three stores | L4 |

## Design rules (Owner, unchanged)

- Lao UI, white cards, 1px neutral border, 8-10px radius, no gradients, no glow, no dark panels.
- Tabs are plain text: active = ink text + 2px teal underline only, no boxes.
- Status chips: solid fill, bold white text, 8px radius, colour by meaning (ok green, missing amber, error red, info blue).
- 390 and 1440, no horizontal scroll.

## Data rules

- Drive `anoulooo132@gmail.com` stays the source of truth for the documents already filled by hand.
- The app never edits Drive. It records what the Owner types, in the browser, and exports.
- Missing value stays blank and is listed. Wrong-year date is flagged red, never rewritten silently.
- No invented prices, VAT rates, tank tables or coefficients.

## Round rules

- One branch and one PR per lane into `main`; lanes never merge, never publish.
- One lane per file; `index.html` belongs to L4 only.
- A lane that cannot push or cannot read a source file stops and reports, it does not guess.
- Under 50 credits means exhausted; the next account continues the same branch.
