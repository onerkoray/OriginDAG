# Scope and verification

## Included

- The [recommendation panel](RECOMMENDATIONS.md) orders enabled supplier pairs from recorded cases. Its tests cover 16,128 rankings, including 4,208 partial plans and 1,152 cases with no feasible shipment. No rating is a live quote or customs decision.
- The [planner](PLANNING.md) supports [four products](SECTORS.md). Each has 252 automatic selections and 324 fixed assignments. The three new product tables in [sectors.js](../dist/sectors.js) refer to fixed assignments for automatic selections. The [automatic schedules](../dist/plans.js) and [supplier records](../dist/trade.js) contain selected costs, supplier indexes and operation times.
- The [bill of materials](../dist/bom.js) contains four fixed example recipes, component descriptions, HS labels, processing links and displayed amounts. All of these sample details are visible to recipients.
- The English site, a clickable bicycle illustration, the bill of materials viewer and two themes.
- Eleven bicycle records, eleven chocolate records and four steel records. Each entry in [samples.js](../dist/samples.js) contains a selector and a recorded Boolean. The selectors use euro cents, grams or six-digit HS strings.
- The UI formats totals, differences and explanatory text for these cases. It reads the recorded verdict directly. There is no general evaluation endpoint or upload field.
- A local theme preference and user-initiated CSV and text downloads. The site needs no third-party scripts, remote fonts or analytics. External links open other sites.

## Outside this package

The Rust engine, its compiled forms, agreement and HS datasets, raw attestations, optimization models, ERP integration code, production data and keys are excluded. The public records and explanations are visible to anyone who receives the site. They reveal the illustrated outcomes and example thresholds.

## Provenance and limitations

The private MILP planner produced the 576 motor scheduling records. The three additional calendars were precomputed separately using illustrative shift lengths, supplier capacities and operation times. The private evaluator supplied the new origin and duty outcomes for three suppliers per product, three order sizes and four rates (108 evaluations). The site stores per-unit amounts and verdicts. Static tests check 9,216 plan and rate combinations across all products, including repeated schedules. Both orders are checked in every combination for a total of 18,432 order views. The checks verify the consistency of material totals and the displayed origin contributions against the recorded outcomes. The interactive editor checks moves against the illustrated schedule. It never re-optimizes a manual edit.

The 26 separate origin explorer outcomes were recorded with the private 0.15.1-preview.1 command-line evaluator. Explanations are editorial summaries. A separate release check compared 47 reference reports across the CLI, Python and WebAssembly. This tested consistency across implementations. It did not independently validate legislation.

Automatic PEM decisions for dates after 20 December 2026 remain on hold pending verification of the protocol matrix in this release. SAP Business One and Business Central checks used a local HTTPS fixture. No live tenant is connected or claimed.

The [comparison tests](../tests/compare.mjs) cover 46,656 ordered pairs across four products, 36 quantity and calendar combinations, four rates and nine assignments on each side. This count includes identical pairs and reversed comparisons. Checks cover held shipments, linked input changes, cost reconciliation, start times and delivery dates. Separate examples cover manual times and CSV output. These tests check consistency of the supplied examples, with no independent legislative verification.

## Review checklist

1. Run the static checks in the [overview](../README.md). They check file names, the fixed record set, local references and selected leakage indicators. They cannot detect every possible disclosure.
2. Open the page offline. Verify the order changes and origin examples in the overview and inspect the active component after a scenario change.
3. Review a downloaded report and a comparison. Confirm the route, date, input, outcome and illustrative-use notice.
4. Keep this repository separate from any private checkout. Only the contents of the static site directory belong on a web host. Never place a full build archive or Git bundle in that directory.
