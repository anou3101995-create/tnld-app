# Pattern: Cargo Receipt IRPC

Status: partial. Only the column set is known, from the draft HTML form the Owner already had.
No real IRPC receipt has been supplied, so the paper layout below is the minimum that the known
columns require and nothing more.

## Columns

| Column | Meaning | Calculation |
|---|---|---|
| LOCATION | loading location / tank | none, typed |
| DESCRIPTION | product description | none, typed |
| QUANTITIES IN LITRS (mm) | compartment level in millimetres | none, typed |
| QUANTITIES IN LITRS (litres) | litres for that line | typed, or from the tank table of that compartment when the Owner has it |
| Unit Price | price per litre | typed by the Owner only, never defaulted |
| Amount | money for that line | litres × unit price |

## Computations

- line amount = litres × unit price, only when both are typed; otherwise the amount cell keeps a
  `ຂາດ` chip and the line is listed under "ຂໍ້ມູນຂາດ"
- document total = sum of line litres, and sum of line amounts for the lines that have a price

## Not available

- real header fields (receipt no., date format, customer block), real tank table, real prices
- therefore the module does not show a total money figure as final; it shows the sum of the priced
  lines and says how many lines still have no price.
