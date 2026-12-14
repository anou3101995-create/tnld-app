# Manual Inv module

File: `modules/manual-inv.js`. Store kind: `manual`. Tab: Manual Inv.

## Structure (from Manual Inv 30.09.19)

Header: ເລກໃບຈ່າຍ, ວັນທີ (d.m.yyyy), ລູກຄ້າ, ວັນສົ່ງ, ເວລາຕື່ມ, ປ້າຍລົດ, ຊື່ຄົນຂັບ, VAT %.
Product table, fixed three rows: Super95, Regular91, Diesel. Each row: ລິດ, ລາຄາ/ລິດ, amount,
ຂາດ/ເກີນ (litres, typed).
Warehouse block, one row per product: ກ່ອນ, ຮັບ, ຈ່າຍ, ຄົງເຫຼືອ.

## Formulas

- line amount = litres × unit price, only when both typed
- subtotal = sum of priced lines; VAT = subtotal × typed rate ÷ 100; grand total = subtotal + VAT
- stock balance = before + in − out; negative balance is shown red
- total litres = sum of the typed litres

## Flags

- year not 2026 -> red on the date field
- litres typed without a price -> amber "ລາຄາຍັງບໍ່ມີ", amount cell shows ຂາດ
- warehouse row with only some of before/in/out -> listed under the form
- negative stock balance -> red cell

## Example used for the check

Structure only: customer "ລູກຄ້າ (ຕົວຢ່າງ)", fill time 08:00, three product rows, warehouse block,
with a chip saying it is a structure example with no real price or quantity.

## Unverified

- real docx values (customer, prices, quantities, warehouse names)
- whether the paper prints a VAT line at all
