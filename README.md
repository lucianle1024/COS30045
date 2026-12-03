# Hospitalised Road Injuries in Australia

Our COS30045 team project, **Beyond the Total**, explores hospitalised road injuries in Australia from 2011 to 2021. The story starts with the national trend, compares road users and follows the selected group into its recorded events and ages. Each chart opens with a question and a cue for reading it. Context returns to the comparison years and shows the counts by residence and recorded First Nations status.

## Run the website

From this project folder in PowerShell:

```powershell
py -m http.server 8000 --directory web
```

Open http://localhost:8000/. If the Python launcher is unavailable, try `python` in place of `py`. VS Code Live Server can also serve `web/index.html`.

D3 is included locally, so the website does not need a CDN. Open the page through an HTTP server so the CSV files can load.

## Publish on GitHub Pages

The deployment workflow serves the files in `web/`, including the local D3 bundle and six CSVs.

1. Open repository **Settings > Pages** and set **Source** to **GitHub Actions**.
2. In **Actions**, open **Deploy COS30045 website**, select **Run workflow**, and use `main`.
3. Open the URL shown by the successful `github-pages` deployment. Verify the four charts, the Context tables and the shared road-user selection.

Later pushes that change `web/` on `main` run the same workflow. The default project URL is `https://lucianle1024.github.io/COS30045/`.

## Use the KNIME workflow

Import `knime/Gr_01_StandUp3.knwf` into KNIME Analytics Platform 5.12.0. The saved workflow contains the three original workbooks and six CSV outputs. To reproduce the data, open it, choose Reset all and Execute all, and inspect the CSVs under the workflow's `data/processed` folder.

| CSV | Grouping | Website use |
| --- | --- | --- |
| `annual_totals.csv` | Year | Overview line |
| `road_user_by_year.csv` | Year and road user | Compare dumbbell |
| `age_sex_by_road_user.csv` | Year, road user, age and sex | Ages heatmap |
| `counterparty_by_road_user.csv` | Year, road user and Counterparty | Events matrix |
| `jurisdiction_by_year.csv` | Year and state/territory of residence | Context |
| `first_nations_by_year.csv` | Year and stated First Nations status | Context |

See the [Stand Up 3 guide](docs/StandUp_03/README.md) for the reader ranges, output checks and demo route.

## Data and interpretation

- The three original workbooks are in `data/raw`. The National views use the full `raw` worksheet. Context uses the two raw panels listed in the Stand Up 3 guide.
- Source: [BITRE Hospitalised Injury Data](https://www.bitre.gov.au/publications/ongoing/hospitalised-injury), September 2023 publication, using AIHW National Hospital Morbidity Database data.
- Filter: `Cause of injury = Traffic`. Measure: sum of `Hospitalisations`. Raw rows are aggregated records, not individual patients.
- The source workbook's Hospitalisations field subtracts the recorded died-in-care cases from Count of cases. The dictionary defines these deaths as occurring within 30 days of admission.
- Unknown age and the combined source sex category `intersex or indeterminate or missing` are retained. The website labels the latter Other / not stated.
- Counts describe hospitalisations. Rates need a suitable exposure denominator. Age-group widths differ. The 2012 Victoria and 2017 NSW recording changes limit comparisons across the affected years.

The original dictionary and assessment files are in `docs/`.

## Checks

We compared the six KNIME exports with the workbook totals and the website data. National checks use T1 and raw group sums. The context checks use each workbook’s T1 and the published First Nations T5 event cells.

```powershell
py tools/verify_data.py
py tools/verify_context.py
npm test
```

The Python check uses only the standard library. The JavaScript tests use Node's built-in test runner; no npm dependencies need to be installed.

Current checks: 117,919 raw records, 86,140 Traffic records, 11 annual control totals matched, and CSV outputs with 11, 132, 1,683 and 996 rows. The two context outputs have 88 residence totals and 22 stated-status totals. See the two verification JSON files in `data/processed`.

## AI use and attribution

We used AI assistance to prepare and check the workflow configuration, build the D3 charts, draft the guided narrative, and write the validation checks. Prompt summaries are included in the workflow annotations and source comments. The workflow configuration draws on the supplied Week 4 and Week 6 class examples and a bundled KNIME Excel Reader example.

The D3 bundle is version 7.9.2, downloaded from [D3's official site](https://d3js.org/getting-started). Its license is included in `web/vendor/D3-LICENSE`.

## Project materials

- [Stand Up 3 - demo, notes and data checklist](docs/StandUp_03/README.md)
- [Stand Up 3 and Week 13 plan](docs/StandUp_03/STANDUP_3_AND_FINAL_PLAN.md)
- [Design Book draft for Stand Up 3](docs/design_book/Gr_01_StandUp3_Draft.md)
- [Stand Up 2 materials](docs/StandUp_02/README.md)
- [Exploratory analysis and findings](docs/EDA_AND_STORY.md)
- [Storyboard and chart alternatives](docs/STORYBOARD.md)
- [Stand Up 2 design preview](docs/design/preview.html)

Serve from the repository root with `py -m http.server 8000` to open the [design preview](http://localhost:8000/docs/design/preview.html) and [current website](http://localhost:8000/web/). The design preview shows the options discussed in Stand Up 2.
