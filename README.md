![OriginDAG — Rules of origin, part by part](docs/cover.svg)

# OriginDAG

**Public interactive showcase · The core engine remains private.**

## Launch · Can spending €17.95 more save €32.05?

[Open the nine-bicycle case](https://origindag.korayoner.dev/#bicycles) and select **Compare with current**. At an illustrative 10% duty rate, the recommended pair of frame suppliers cuts duty by €50 and finishes a day earlier. Set the rate to zero and the original pair wins. The comparison excludes freight, VAT and brokerage.

Try the same decision with motors, T-shirts or chocolate. The [working paper and replication data](https://doi.org/10.5281/zenodo.25530469) document the synthetic examples.

[Watch the 40-second bicycle case](dist/overview.mp4) · [Read the transcript](docs/VIDEO.md) · [Discuss a pilot](mailto:iletisim@korayoner.dev?subject=OriginDAG%20pilot%20discussion)

Use fictional data only. Please keep company files, declarations and customer details private.

[![Showcase checks](https://github.com/onerkoray/OriginDAG/actions/workflows/showcase.yml/badge.svg?branch=main)](https://github.com/onerkoray/OriginDAG/actions/workflows/showcase.yml)

[Open the interactive demo](https://origindag.korayoner.dev/) · [Offline downloads](https://github.com/onerkoray/OriginDAG/releases/tag/showcase-v0.15.1-rc.2) · [Explore the ranking method](docs/RECOMMENDATIONS.md)

**Can a more expensive supplier reduce total cost?** Try it with electric motors, road bicycles, cotton T-shirts or chocolate. For nine bicycles at an assumed 10% rate, switching only B from Orbit to Spoke adds €19.95 at the factory and removes €50.00 in duty. The net reduction is €30.05. B arrives two days earlier. The last delivery moves up one day.

Reassigning both orders to Spoke / Alpen raises factory cost by €17.95 relative to the initial plan. Duty falls by €50.00, so total cost drops by **€32.05 net**, from €798.97 to €766.92. Both orders arrive one day earlier.

OriginDAG connects preferential origin analysis with sourcing and production planning. This English preview uses recorded results from the private research build `0.15.1-preview.1`. It runs offline without accounts or installation.

## Cite the working paper

Öner, K. (2026). *[When duty changes the supplier choice](https://doi.org/10.5281/zenodo.25530469)* (version 0.3). Zenodo. [DOI 10.5281/zenodo.25530469](https://doi.org/10.5281/zenodo.25530469)

The study compares 1,296 supplier assignments across four synthetic production cases. At 10% duty, choosing by total cost lowers the bill in 72 of 144 settings. The [replication archive](https://zenodo.org/records/25530469) contains six tables and three Python scripts for checking the calculations against the [recorded showcase](https://github.com/onerkoray/OriginDAG/releases/tag/showcase-v0.15.1-rc.2). The paper and synthetic data use CC BY 4.0. MIT covers only those three scripts. Neither license applies to this repository or the private engine.

## Try the four products

Extract the repository, open [dist/index.html](dist/index.html) in a browser and select **Try the bicycle case**. Change order B from **Orbit** to **Spoke**. Watch the origin count, import duty, total and Gantt update together. Select **Details** for the reason. Repeat the experiment with [all four products](docs/SECTORS.md). Each product keeps its own edits while the page stays open.

The three new calendars use illustrative operation times. The motor calendars come from the private planner. All four use recorded origin decisions.

## Find a supplier plan

Open **Recommended plan** and choose a priority. The demo checks up to nine enabled pairs and first protects the quantity delivered by the deadline. The default then favors qualifying units. Choose **Lowest total**, **Lowest duty** or **Earliest delivery** to change that trade-off. Open **Why this plan?** for the ranking and the reason for each order.

In the bicycle base case, choosing Spoke for A and Alpen for B brings the total to €766.92, a €32.05 reduction at 10% illustrative duty. Try **Compare with current** to see both changes on the Gantt. At 0% duty, **Lowest total** keeps the original €748.97 plan. See the [recommendation method](docs/RECOMMENDATIONS.md) for ties, shortages and manual edits.

## Compare two supplier plans

Select **Bicycles**, **Reset plan**, then **Compare scenarios**. The left column uses Orbit for order B. The right column uses Spoke. Both columns keep the four units in A and five in B, the same Friday deadline and standard shifts.

| Illustrative MFN rate | Plan 1 · Orbit | Plan 2 · Spoke | Plan 2 minus plan 1 |
|---|---:|---:|---:|
| 10% | €798.97 | €768.92 | −€30.05 |
| 5% | €773.97 | €768.92 | −€5.05 |
| 0% | €748.97 | €768.92 | +€19.95 |

1. Select any supplier in either column. **Order details** follows that order. Select the other order to check whether its delivery moved too.
2. Select a component in one tree to inspect both versions. Underlines mark changed inputs. **Materials** shows the purchased quantity and cost for the selected order. Narrow screens use this list to keep the two plans aligned.
3. Select a Gantt row to compare its start times, setup and run times. The delivery difference uses the end of the last operation plus a transit day.
4. Use **Swap** to reverse the comparison or **Export CSV** to save both orders in both plans. **Use plan 1** or **Use plan 2** applies that column and its rate. **Production plan** exits without applying the comparison.

The comparison is confined to the named suppliers and recorded cases. See the [scenario notes](docs/SECTORS.md) for schedule and capacity assumptions.

## Follow an order through the bill of materials

1. Under **BOM & origin**, select order B and click **Frame**. The highlighted path leads to the bicycle. The inspector shows the source, HS code, order cost and contribution to the final origin test.
2. Select **Wheel** to see why the steel still costs money even when it contributes zero to the final test. Switch to **Materials** for the quantities and purchase costs of the entire order.
3. Select **Wheel builds** below the diagram to focus the operation on the Gantt. Moving a bar updates the time beneath the diagram. Selecting a Gantt bar also selects its order in the tree.
4. Use **Export CSV** for both orders, the operations and the material breakdown. The [four example recipes](docs/SECTORS.md) explain the input assumptions.

## Compare the motor orders

Select **Motors** and **Reset plan**. Leave the illustrative MFN rate at 10%.

| Action | Suppliers A / B | Passing units | Factory | Duty | Total |
|---|---|---:|---:|---:|---:|
| Reset plan | Delta / Nova | 4 of 9 | €451.52 | €30.00 | €481.52 |
| Change B to Atlas | Delta / Atlas | 9 of 9 | €476.52 | €0.00 | €476.52 |
| Minimize total incl. duty | Atlas / Delta | 9 of 9 | €473.72 | €0.00 | €473.72 |

Check order B on the Gantt chart. After the first switch, its press operation moves from Thursday to Tuesday. Try 5% and compare the nine supplier assignments again. The lowest-cost pair changes with the duty assumption.

The motor case includes a €31 unfinished motor per unit. Totals differ from earlier steel-and-wire examples. Customs values, classification, rates and source declarations are illustrative. These are scenario comparisons with no claim of legal validity.

Select a Gantt bar and try **+5m**, drag it along the line or move it to another day. Check the updated dates, undo changes or export the plan as CSV. [Read the production assumptions](docs/PLANNING.md).

## Explore the origin examples

1. Download or clone this repository. Extract the archive if necessary, then open [dist/index.html](dist/index.html) in a modern browser with JavaScript enabled.
2. Select **Wheel** on the bicycle drawing. Follow the steel and hub into the wheel assembly.
3. Select **Compare**. The two columns show €45.00 and €45.01 against a €100.00 ex-works price.
4. Select **Use scenario B**. Open **View decision trace** to see the cost breakdown and reasoning. **Save report** exports the current example as plain text.

The colored marks below the slider are individual records. Their spacing represents sample order. A single step can be one cent or several euros. Keyboard users can use Tab and the arrow keys. Escape closes the comparison.

| Recorded case | Input to change | First comparison | Observed change |
|---|---|---|---|
| Bicycle · HS 871200 | Frame price | €45.00 → €45.01 | Pass → Fail |
| Chocolate · HS 180632 | Sugar in a 1 kg batch | 400 g → 401 g | Pass → Fail |
| Steel coil · HS 720825 | Steel input HS code | 720711 → 720690 | Fail → Pass |

[Read the case notes](docs/CASES.md) · [Review the package boundary](docs/SCOPE.md) · [Third-party notices](THIRD_PARTY.md)

## Full edition

The private research preview runs locally and accepts user-supplied bills of materials. It includes Studio, a command-line interface and Python bindings. Live ERP validation and independent rule review are pending. The demo uses fixed historical examples. The private build pauses automatic PEM decisions for dates after 20 December 2026 until the protocol matrix is verified. There is no public download of the full edition or hosted calculation service.

## What the project studies

The research engine connects trade routes, agreement versions and material evidence to a product-specific decision. Its planner explores how supply constraints, shifts and purchasing costs affect production. The interactive examples show how constraints affect costs, sourcing and delivery.

The examples use fictional prices and historical snapshots. They cannot establish legal origin or entitlement to a tariff preference. The public code contains the interface, illustrations and selected outcomes. The evaluator, rule packages, solver, enterprise connectors and signing components remain private.

## Check or rebuild the offline page

The [dist](dist/) directory is the complete static site. The optional maintenance tools use Node.js 20 or later and only built-in modules. Run from the repository root.

```sh
node tests/check.mjs
node scripts/standalone.mjs
```

The second command writes `OriginDAG-Advisor-0.15.1.html` locally. It embeds the same interface, records, local video, fonts and notices. Neither command publishes anything.

For feedback, contact iletisim@korayoner.dev.

## Publishing checks

[GitHub Actions](https://github.com/onerkoray/OriginDAG/actions/workflows/showcase.yml) runs the full checks on pull requests, pushes to main and showcase tags. The [Vercel configuration](vercel.json) runs `node tests/site.mjs` before serving the static files in `dist/`. The checks cover supplier rankings, material totals, delivery dates, recorded origin decisions and publishing metadata. They also reject unlisted assets and unexpected changes to fonts or the social image.

The web release contains only the site files. The standalone HTML works offline and uses the same recorded examples. Both exclude the research engine. Each release includes SHA-256 checksums for its two downloads.

Please use fictional inputs in feedback. Keep supplier identities, invoices, credentials and customs documents private.

[Koray Öner](https://korayoner.dev/) · [Project directory](https://oss.korayoner.dev/) · [GitHub profile](https://github.com/onerkoray)
