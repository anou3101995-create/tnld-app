# ໃບຈ່າຍ / PVO module

File: `modules/invoice-pvo.js`. Store kind: `invoice`. Tab: ໃບຈ່າຍ / PVO.

## Two documents, two sub-tabs

### ໃບຈ່າຍນ້ຳມັນອອກສາງ (type `issue`)

Header: ເລກໃບຈ່າຍ, ວັນທີ, ລູກຄ້າ, ຕົ້ນທາງ, ປາຍທາງ, ລົດ, ຄົນຂັບ, VAT %.
Lines: product (REGULAR/DIESEL/GASOIL), ລິດ 30°C, ລາຄາ/ລິດ.

- line amount = litres × unit price, only when both typed
- subtotal = sum of priced lines
- VAT = subtotal × typed VAT rate ÷ 100 (rate is typed; there is no default rate)
- grand total = subtotal + VAT
- total litres = sum of the typed litres

### TNLD PVO Bill of Loading (type `pvo`)

Header: ເລກ PVO, Bill of Lading, Delivery no., Invoice no., ວັນທີ, ລົດ, ຄົນຂັບ, ຕົ້ນທາງ,
ປາຍທາງ, Seal no., ສິນຄ້າ, ລິດສົ່ງ 30°C, ຄວາມໜາແໜ້ນ, ອຸນຫະພູມ, ລິດຮັບ 30°C.

- loss/gain = received 30°C − loaded 30°C; percent = loss ÷ loaded × 100
- litres 15°C = loaded 30°C − ((temp − 15) × coefficient × loaded 30°C), coefficient by product

## Flags (never auto-edited)

- year not 2026 -> red on the date field
- received litres lower than loaded -> negative loss shown, amber chip on the row
- two saved documents with the same Delivery + Invoice pair -> amber chip on both list entries
- any missing required field -> field name in the list under the form

## Example used for the check

PHUTTHIPHONG 10.12.2026: truck 74-6474, delivery 7016211811, invoice 8804251541; truck 74-6476,
delivery 7016211809, invoice 8804251345. Prices and VAT are left blank because no price source is
verified.

## Unverified

- unit prices and VAT rate (no price list supplied)
- real PVO numbering and seal numbers
