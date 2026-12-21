# Motor example and shared planning controls

See [four product scenarios](SECTORS.md) for bicycle, textile and chocolate assumptions. The scheduling counts and steel capacity figures below apply to motors.

Two electric motor orders follow the same Türkiye to Great Britain route. The example starts on Monday 15 June 2026. The fixed assessment date is 18 June. The recorded product classification is HS 850110. Supplier choices drive the origin panel, duties, costs, Gantt chart and CSV together.

## Sourcing and product evidence

Each motor uses one kit containing four steel units and a €31 unfinished motor. The bars show steel usage against capacity. Two €6 wire units from a separate supplier arrive on Tuesday.

| Supplier | Kit source | Kit cost | Steel capacity | Ready | Recorded motor test |
|---|---|---:|---:|---|---|
| Atlas | TR | €40.60 | 40 | Tue 16 | Pass |
| Delta | GB | €37.80 | 24 | Wed 17 | Pass |
| Nova | CN | €35.60 | 20 | Thu 18 | Fail |

The two passing examples assume originating inputs with supporting evidence. The Nova case has a non-originating unfinished motor under the same heading as the output. Its €31 value is 51.67% of the €60 ex-works price. The recorded case fails both the heading change and the 50% value condition. The core and stator qualify separately. Country alone does not determine origin.

For this example the customs value is also €60 per motor. A pass assumes proof and a 0% preferential rate. A fail uses the illustrative MFN selection of 0%, 5%, 10% or 15%. A zero duty can occur even on a fail. No current tariff is retrieved. The total includes materials, shift cost including setup, and hypothetical duty. It excludes VAT, freight, brokerage and other charges. Held orders have no booked expenses, shipment or origin result.

## Changing decisions

- Use **Origin by order** to assign a supplier directly. Selecting an unavailable supplier enables it. A supplier shown on a held order is a proposed option only. The order remains held until a feasible schedule is loaded.
- Availability checkboxes and presets select recorded factory-cost plans. The supplier shown for an unallocated order defaults to the first available option. The **Minimize factory cost** action restores automatic assignments for the enabled pool.
- **Compare all** lists all nine supplier pairs. **Minimize total incl. duty** compares plans by scheduled volume, order A priority, then cost including duty. If expanding the pool improves volume or cost, the button reads **Optimize across all suppliers**. Using it reopens the pool.
- A rate change preserves supplier assignments and any manual time edits. Run the comparison again to choose the lowest-cost pair for the new rate. At 5%, Delta / Nova costs €466.52. Reversing the pair costs €465.72.
- Changing orders, assignment, deadline or calendar loads a recorded schedule. Changes in volume are marked separately so a held order cannot be mistaken for savings.

## Reading and editing the Gantt

- **Week** shows Tuesday through Thursday. Monday is the release day. Friday is the latest delivery day. Each cell spans the available shift of its own line. Bar length includes setup, shown with stripes.
- **Day** uses one clock from 08:00 to 17:00 for all lines. Select a date in the header to inspect it. The shaded window shows when each line runs.
- **Edit** by dragging a bar horizontally in five-minute increments. Alternatively select a bar and use the day picker or minute buttons. The day picker preserves the time of day. Rejected moves leave the plan intact.
- **Undo move** steps back through successful changes. **Restore schedule** reloads the recorded times for the current inputs. A preset, supplier or order change replaces the schedule and clears undo history.
- **Export CSV** saves the current plan, including held orders, delivery days, costs and setup times. The export identifies manual edits. Changes are in memory only.

| Operation | Starts | Standard / extended minutes | Setup | Processing per motor | Cost per minute |
|---|---|---:|---:|---:|---:|
| Core press | 08:00 | 70 / 140 | 15 min | 2 cores × 5 min | €0.02 |
| Winding | 10:30 | 75 / 145 | 10 min | 12 min | €0.03 |
| Assembly | 13:00 | 110 / 220 | 20 min | 18 min | €0.04 |

The illustrated editor checks material arrival, shift boundaries, same-line collisions, operation order and one day of transit. It preserves supplier assignments and durations. Costs remain fixed because the rate per minute is constant for each line.

## What runs locally

Each order has three quantities, with two deadlines and two calendars. These 36 combinations each have seven supplier availability sets and nine fixed assignments. The private planner supplied 252 automatic and 324 fixed-assignment schedule records. Some have identical times. All 576 are checked at four rates, giving 2,304 plan/rate combinations.

The scheduling runs cover steel, wire and machine time. The unfinished motor comes in the steel shipment, introduces no additional operations or capacity constraints and costs the same per scheduled unit for all suppliers. Its constant price is added in the display totals. The private evaluator separately assessed the complete motor recipe for each supplier, including this input. The page joins the two sets of recorded results by supplier and order, so a failed preference test still allows production at the illustrated MFN cost. It compares only these recorded alternatives. It does not run a general-purpose solver or a legal rule engine.

[Return to the overview](../README.md)
