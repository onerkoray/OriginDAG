# Four product scenarios

Select a product in **Origin & production**. Choose **Reset plan** to start with four units in A and five in B, standard shifts, Friday delivery and an illustrative 10% MFN rate. Change only B. The arrival row and the three operations move together. Select the arrival or **Details** to inspect the recorded outcome.

| Product | HS | Route | Supplier A | Change B | Total before | Total after |
|---|---|---|---|---|---:|---:|
| Electric motor | 850110 | TR → GB | Delta | Nova → Atlas | €481.52 | €476.52 |
| Road bicycle | 871200 | GB → EU | Alpen | Orbit → Spoke | €798.97 | €768.92 |
| Cotton T-shirt | 610910 | TR → CH | Tela | Lotus → Loom | €638.71 | €618.71 |
| Chocolate, 1 kg | 180632 | GB → EU | Sucre | Cana → Clover | €710.84 | €683.34 |

All four switches move the first operation for B from Thursday to Tuesday. The motor schedule still needs Wednesday for winding and assembly. B arrives on Thursday instead of Friday, while A moves from Thursday to Friday. For bicycles, T-shirts and chocolate, B arrives on Wednesday and A keeps its Thursday delivery. Passing units rise from 4 to 9. The assumed duty drops from €30 for motors or €50 for each other scenario to zero. Keep the suppliers and change the MFN rate to see why a passing result and a lower total are separate questions.

## Reading differences

The summary measures plan 2 minus plan 1 across **both** orders. The lower panels compare the selected order. They show recipe quantities per finished unit in the diagram and extended quantities for the order in the material list. Only scheduled orders contribute to the booked total. When different orders ship, or no orders ship, treat the difference as a change in booked amounts. It does not measure a saving for the same work.

Both columns start from the production plan's quantities, delivery deadline, shifts and rate. Plan 1 uses its current assignments. Plan 2 starts with one alternative for the inspected order. Both columns allow every sample supplier. The rate control applies to both columns. Switching products keeps each comparison until you leave comparison mode. **Reset** rebuilds the current comparison from the active plan.

A matching supplier pair uses the active Gantt, including manual edits. Other pairs load recorded calendars. Applying an alternative enables its suppliers and replaces time edits. Selecting the active pair keeps its times. The comparison CSV contains costs, per-order decisions and reasons, input quantities, delivery differences in days and operation start differences in elapsed minutes. A blank difference indicates that at least one schedule lacks that operation or delivery.

## What changes in the recipe

All prices, capacity limits and supplier names are fictional. The assessment date is 18 June 2026. Each order uses one supplier for the selected input. Each supplier has a specific origin and evidence assumption. The browser reads a recorded outcome for each case. Country labels alone cannot establish origin.

- **Motors** use a steel kit under the Türkiye–UK FTA. See the [motor example and editor controls](PLANNING.md).
- **Bicycles** use a frame, two wheels and a drive. The wheel inputs cost €26 in total and the drive costs €10. Both wheel assemblies qualify in the recorded EU–UK TCA case. Orbit's non-originating frame exceeds the €45 allowance by one cent. The two other frames have originating evidence.
- **T-shirts** use one allocation of jersey per garment. The revised PEM example includes cutting and joining in Türkiye. The Lotus case fails the processing test. The Tela case assumes an EU supplier declaration. Loom provides originating Turkish fabric.
- **Chocolate** uses 410 g sugar, 150 g milk at €16 and 440 g cocoa at €24 per batch. In the EU–UK TCA example, Cana's non-originating sugar represents 41% of the weight and 31% of the ex-works value. Both alternatives fail. The other two suppliers have originating evidence.

For the three new products, each unit has an assumed ex-works price and customs value of €100. Qualifying orders assume proof and a 0% rate. Other shipped orders use the selected MFN rate. The [separate origin examples](CASES.md) explore other inputs and dates and do not change the plan.

## Reading the tree

The tree shows quantities and input prices for one finished unit. Select a node to highlight its downstream path. Green indicates an originating material or a passing assembly. Amber indicates a non-originating material or a failed test. The status of a single input cannot establish the outcome for the finished product.

| Product | Path to inspect | How to read it |
|---|---|---|
| Motor | Steel → Core → Stator → Motor | Two cores consume four steel units. One core also goes directly to final assembly. The motor blank is purchased with the steel. |
| Bicycle | Hub → Wheel → Bicycle | The wheel node represents two assemblies. The two hubs and two steel units appear once each as extended lines in the purchase list. |
| T-shirt | Jersey → Cut panels → T-shirt | Cut panels mark a process step. The sample has no separate tariff classification, purchase cost or origin assessment at this step. |
| Chocolate | Sugar, milk and cocoa → Chocolate | One batch weighs 1,000 g. Cocoa contributes €24 to total non-originating value even when the sugar qualifies. The sugar tests concern sugar alone. |

**Materials** expands the purchase quantities to the requested order size. The sum includes purchased inputs only. Adding the shift charge and illustrative duty gives the order total. The figure labelled “counted” is the amount reaching the final non-originating value per finished unit. A value test is only one part of some examples.

A manual supplier change opens the affected order and selects the relevant input. Order tabs keep the selected component for comparison. The three operation shortcuts display the current start times. A held order shows proposed input quantities with no booked amounts, final decision or available operations.

## Purchasing and capacity

The columns show supplier, input price and weekly capacity in finished units. The common materials arrive with the selected input. Monday is the release date.

| Input | Tuesday | Wednesday | Thursday |
|---|---|---|---|
| Frame | Spoke GB · €49 · 10 | Alpen DE · €47 · 7 | Orbit TW · €45.01 · 5 |
| Jersey | Loom TR · €69 · 11 | Tela EU · €66 · 6 | Lotus CN · €63 · 5 |
| Sugar | Clover GB · €35.50 · 10 | Sucre FR · €33.50 · 6 | Cana BR · €31 · 6 |

## Production assumptions

The three new calendars were prepared offline using fictional processing times. Each cell below gives the start time, standard window in minutes, then setup minutes plus running minutes per unit. Extended shifts double each window. Hourly rates stay fixed.

| Product | First line · €0.02/min | Second line · €0.03/min | Third line · €0.04/min |
|---|---|---|---|
| Bicycles | Wheel builds 08:00 · 80 · 12 + 13/unit | Assembly 11:00 · 95 · 15 + 16/unit | Brake test 14:15 · 55 · 8 + 9/unit |
| T-shirts | Cutting 08:30 · 50 · 8 + 8/unit | Stitching 10:40 · 100 · 12 + 17/unit | Pressing 14:30 · 40 · 6 + 6/unit |
| Chocolate | Mixing 08:15 · 88 · 16 + 14/unit | Tempering 11:15 · 75 · 12 + 12/unit | Moulding 14:00 · 65 · 14 + 10/unit |

Operations run in sequence with one day for delivery. An order ships in full or stays on hold. Automatic assignments maximize scheduled volume, favor A on ties and minimize factory cost. The duty-inclusive comparison uses the same volume and order priority. It evaluates up to nine recorded pairs per product. The four products have independent capacity pools. Switching products preserves edits in memory until the page reloads.

[Return to the overview](../README.md)
