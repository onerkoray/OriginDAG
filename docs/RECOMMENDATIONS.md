# Supplier recommendations

**Recommended plan** compares the sample supplier assignments for the current product. The browser can read at most nine recorded pairs. Each pair assigns a single supplier to each of two orders. The selection is local to the demo. It cannot issue a purchase order or evaluate an arbitrary recipe.

## Reading a recommendation

1. Select **Bicycles** and **Reset plan**. The initial pair is Alpen / Orbit. At 10% MFN, Spoke / Alpen qualifies all nine bicycles and costs €766.92 including duty. The initial pair costs €798.97.
2. Open **Why this plan?** to see the origin reasons, trade-offs and the table of enabled alternatives.
3. Select **Compare with current**. The recommendation fills the second column. Inspect the changed materials and operation times. Both columns can explore all sample suppliers, while the recommendation continues to respect the production plan's enabled pool.
4. Set the comparison rate to 0% and try **Lowest total**. A lower factory bill can now outweigh the origin advantage. Switching priorities never changes an order on its own.
5. Choose **Show as plan 2** to refresh that column, or **Apply to production** to accept the recommended assignment and rate. **Production plan** exits comparison without applying a draft.

## What wins

All priorities maximize units that can ship by the chosen deadline, then favor order A if volume ties. This keeps two equal-sized orders from silently replacing each other. Held orders have no booked cost or final origin decision. If no enabled pair ships any order, no recommendation is available. Partial plans are identified explicitly and changes in shipped orders never count as savings.

| Priority | Remaining criteria in order |
|---|---|
| Origin first (default) | Most passing units, lowest total, lowest duty, earliest delivery |
| Lowest total | Lowest total, most passing units, lowest duty, earliest delivery |
| Earliest delivery | Earliest delivery, most passing units, lowest total, lowest duty |
| Lowest duty | Lowest duty, most passing units, lowest total, earliest delivery |

Delivery first compares the last shipment date, then the sum of delivery days from the shared start. The final tie breakers favor the active production assignment, then supplier list order. These are sequential comparisons. There are no hidden weights. Duty is already included in total cost. A 0% rate can leave duty at zero even for an order that fails its origin test.

The current assignment includes manual Gantt edits. Other pairs use their recorded times. A different assignment replaces manual edits. **Reset plan** restores the default priority for the selected sector. The separate **Compare all** table lists the entire pool by duty-inclusive cost and volume, independent of recommendation priority.

## Base cases

The following totals use the two default orders, standard shifts, Friday delivery and a fictional 10% MFN rate. All four recommendations ship nine units, pass the recorded origin test for nine units and incur zero illustrative duty.

| Product | Supplier A / B | Total | Reduction vs. base | Delivery A / B |
|---|---|---:|---:|---|
| Motors | Atlas / Delta | €473.72 | €7.80 | Fri / Thu |
| Bicycles | Spoke / Alpen | €766.92 | €32.05 | Wed / Thu |
| T-shirts | Loom / Tela | €615.71 | €23.00 | Wed / Thu |
| Chocolate | Clover / Sucre | €681.34 | €29.50 | Wed / Thu |

In the motor example, A arrives one day later and B one day earlier. Both meet the deadline. See [product assumptions](SECTORS.md) and [scope](SCOPE.md) before interpreting the examples.
