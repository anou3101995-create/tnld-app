# Pattern: Cargo Receipt SPRC (Level of loading SPRC report)

Status: partial. The Owner confirmed the report covers 10 trucks with 5 compartments each; no real
SPRC receipt file was supplied, so per-compartment litre values are typed only.

## Structure

- header: report no., date, loading point SPRC, destination THANALENG
- 10 truck blocks, each with truck no. and 5 compartments
- per compartment: level (mm) and litres; tank table not supplied, so mm is kept as typed and
  litres stay manual
- truck total = sum of its compartment litres
- report total = sum of the 10 truck totals

## Not available

- real mm-to-litre tank table
- one real filled SPRC report to compare totals with
