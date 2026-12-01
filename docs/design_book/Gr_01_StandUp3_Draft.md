# Beyond the Total

COS30045 Data Visualization | Stand Up 3 Design Book draft

Gr_01 - Nguyen Huyen Minh Nhat and Le Tuan Huy | 28 November 2026

## 1. Purpose and audience

We built this website for readers who want to explore hospitalisations from road crashes in Australia between 2011 and 2021. Our main question is what the national total hides. The example we use is 2019 to 2020. The national count fell from 39,866 to 37,966, while pedal cyclist hospitalisations rose from 7,302 to 8,332. We follow that group into its event and age profiles.

The tasks are to compare two years across road users, read the distribution of recorded counterparties for a selected year, and compare age composition. The same road user selection connects those tasks.

## 2. Data and preparation

The National September 2023 workbook has 117,919 aggregated records on its raw worksheet. We retain the 86,140 Traffic records and sum the source Hospitalisations field. We keep the original event categories and include all recorded sex categories and Unknown ages. The source defines the Hospitalisations field by adjusting Count of cases for recorded deaths in care.

| Extract | Grouping and check |
| --- | --- |
| Annual totals | Year. Eleven published T1 annual totals match |
| Road users | Year and road user. 132 groups match the National raw aggregation |
| Age and sex | Year, road user, age group and sex. The 1,683 rows sum to the same 132 groups |
| Counterparty | Year, road user and Counterparty. The 996 rows sum to the same 132 groups |

## 2.1. Context workbooks

The State and Territory branch reads the residence panel in `raw!A2:F178`. It aggregates 176 Traffic rows by year and jurisdiction. All 88 totals match T1. The Australia total also includes unrecorded or migratory/offshore residence.

The First Nations branch reads the complete numeric Counterparty panel in `raw!AG2:AM178`. It groups 176 Traffic rows by year and stated First Nations status. All 22 annual counts match T1, and the raw event aggregation matches all 88 published cells in T5. Other blocks contain `n.p.` values, which we leave as published. Australia totals include unstated or inadequately described status.

We reset and reran the workflow in KNIME 5.12.0 and reconciled all six exports. We imported the saved `Gr_01_StandUp3.knwf` into a clean workspace and reproduced the same six CSVs from its embedded workbooks.

Counts describe recorded hospitalisations. Population-adjusted risk would require an appropriate exposure denominator. The site marks the 2012 Victoria and 2017 NSW changes in recording and uses a separate caption to explain what Counterparty represents.

## 3. Visualisation Design

We presented several possibilities in Stand Up 2. For Stand Up 3, we selected a line for the national context, a dumbbell for the two-year comparison, a matrix for recorded event categories, and a heatmap for age composition. The four questions let us read the same selected road user across views.

| View | How to read it |
| --- | --- |
| Overview | Read successive recorded years on a line. Gaps mark the two changes in recording |
| Compare | Read a circle and a diamond on the same scale. The right-hand value gives the difference. A table shows counts and percentage change |
| Events | Scan one Counterparty column down multiple groups. The denominator is the total for each row at the selected profile year |
| Ages | Compare within-group age shares, or switch to counts. Age bands vary in width. The exact-count table includes the full set of age bands |

We sketched a Sankey to show the distribution of categories for one road user. We chose a matrix because the same category can be read in one column across multiple groups. For example, cyclists have a 45.4% non-collision share in 2021. Selecting Car passenger highlights another row in both Events and Ages. Comparison years stay separate from the profile year so readers can inspect a later profile without changing the earlier comparison.

![Figure 1. Events matrix captured from the running website, with Pedal cyclist selected in 2021.](../StandUp_03/evidence/events_live.png)

The Context section uses tables to show exact numbers for the same pair of years as Compare. Between 2019 and 2020, Victoria fell by 1,508 while Queensland rose by 286. The separate First Nations table shows an increase of 434 in recorded hospitalisations for First Nations peoples in the same years.

## 4. Evaluation to date

We checked data outputs with nine JavaScript tests and nine EDA tests. We also ran the default story, linked selection, independent year controls, exact count tables, keyboard input, reset, layout at 1440, 375 and 320 pixels, and both missing-CSV cases in Chromium. When a context CSV is unavailable, the four National charts still load. These are technical checks. Our next test is to watch readers complete the tasks below.

| Task | Evidence to record |
| --- | --- |
| Find a group that rose when the national count fell | Group and years named, path taken and time |
| Explain what 45.4% represents in Events | Count, denominator, year and selected road user |
| Select Car passenger and find its largest age band | Whether the reader notices the selection stays active in Ages |

We will record the first misunderstanding, revise the label or control involved, and rerun that task. The final book will include the observed results and a before/after example.

## References

- Bureau of Infrastructure and Transport Research Economics. (2023). Hospitalised injury data, September 2023. https://www.bitre.gov.au/resource/road-safety/hospitalised-injury
- Bureau of Infrastructure and Transport Research Economics. (2023). Hospitalised injury data dictionary, September 2023. See the copy in the project repository.
- AI assistance helped implement the web views, check the CSV aggregates and prepare the draft materials. The team will record its own review and declaration for submission.
