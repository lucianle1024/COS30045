"""Reconcile the two BITRE context workbooks with their published controls."""

import argparse
from collections import Counter
import csv
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile

from verify_data import ROOT, PROCESSED, check_export, integer, sheet_rows

STATE_FILE = "state-and-territory-hospitalisation-injury-publication-2023.xlsx"
FIRST_NATIONS_FILE = "First-Nations-hospitalised-injuries-2023.xlsx"
STATES = dict(zip("BCDEFGHI", ("NSW", "Vic", "Qld", "SA", "WA", "Tas", "NT", "ACT")))
STATUS = {"B": "First Nations people", "C": "Non-Indigenous"}
EVENTS = dict(zip("BCDE", ("Car, pick-up truck or van", "Fixed or stationary object",
                           "Non-collision transport accident", "Other")))
YEARS = range(2011, 2022)
HALF_YEARS = ("Jan-Jun", "Jul-Dec")


def raw_counts(book, columns, headings, groups):
    """Read one rectangular raw panel and require each published half-year key."""
    year, period, cause, count, *categories = columns
    rows = iter(sheet_rows(book, "raw"))
    next(rows)
    header = next(rows)
    assert [header[column] for column in columns] == headings, header
    seen = set()
    annual = Counter()
    source_rows = 0
    for row in rows:
        if year not in row:
            continue
        source_rows += 1
        if row.get(cause) != "Traffic":
            continue
        yr = integer(row[year])
        half = row[period]
        group = tuple(row[column] for column in categories)
        assert yr in YEARS and half in HALF_YEARS and group in groups, (yr, half, group)
        key = (yr, half, group)
        assert key not in seen, ("Duplicate half-year group", key)
        seen.add(key)
        value = integer(row[count])
        assert value >= 0, key
        annual[(yr, *group)] += value
    assert seen == {(yr, half, group) for yr in YEARS for half in HALF_YEARS for group in groups}
    return annual, source_rows, len(seen)


def t1_controls(book, columns, national_column):
    records, national = {}, {}
    for row in sheet_rows(book, "T1"):
        if not row.get("A", "").isdigit():
            continue
        year = integer(row["A"])
        assert year in YEARS and year not in national, year
        national[year] = integer(row[national_column])
        for column, label in columns.items():
            records[(year, label)] = integer(row[column])
    assert set(national) == set(YEARS)
    return records, national


def state_totals(book):
    actual, rows, traffic = raw_counts(
        book, ("A", "B", "C", "D", "F"),
        ["calendar year", "6-monthly", "cause of injury = traffic",
         "count of cases excluding died in hospitals within 30 days", "state or territory"],
        {(state,) for state in STATES.values()},
    )
    controls, national = t1_controls(book, STATES, "J")
    assert actual == controls, "State/territory raw totals differ from T1"
    return actual, national, {
        "range": "raw!A2:F178", "source_rows": rows, "traffic_rows": traffic,
        "matched_t1_cells": len(controls),
        "scope": "Eight residence jurisdictions. The published Australia total includes other or unrecorded residence.",
    }


def first_nations_totals(book):
    events, rows, traffic = raw_counts(
        book, ("AG", "AH", "AI", "AL", "AJ", "AK"),
        ["Calendar year", "6-monthly", "Cause of injury = traffic", "Hospitalisations",
         "First Nations status", "Counterparty"],
        {(status, event) for status in STATUS.values() for event in EVENTS.values()},
    )
    totals = Counter()
    for (year, status, _), count in events.items():
        totals[(year, status)] += count
    controls, national = t1_controls(book, STATUS, "D")
    assert totals == controls, "First Nations raw totals differ from T1"

    published = {}
    status = None
    for row in sheet_rows(book, "T5"):
        title = row.get("A", "")
        if title in ("First Nations peoples", "Non-Indigenous Australians"):
            status = STATUS["B"] if title == "First Nations peoples" else STATUS["C"]
        if title.isdigit():
            year = integer(title)
            assert status and totals[(year, status)] == integer(row["F"]), (year, status)
            for column, event in EVENTS.items():
                key = (year, status, event)
                assert key not in published, key
                published[key] = integer(row[column])
    assert events == published, "First Nations Counterparty cells differ from T5"
    return totals, national, {
        "range": "raw!AG2:AM178", "source_rows": rows, "traffic_rows": traffic,
        "matched_t1_cells": len(controls), "matched_t5_cells": len(published),
        "scope": "Two stated status groups. Published national totals also include not stated or inadequately described status.",
        "suppression": "The selected Counterparty block has numeric counts. Other blocks contain n.p. and are left as published.",
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="Rebuild both verified context CSVs and the audit report.")
    parser.add_argument("--knime-output", type=Path, help="Also reconcile CSVs saved by KNIME in this folder.")
    args = parser.parse_args()
    with (PROCESSED / "annual_totals.csv").open(encoding="utf-8-sig", newline="") as source:
        national = {integer(r["year"]): integer(r["hospitalisations"]) for r in csv.DictReader(source)}
    assert set(national) == set(YEARS)

    report = {"status": "PASS", "workbooks": {}}
    for input_name, collect, output_name, dimension in [
        (STATE_FILE, state_totals, "jurisdiction_by_year.csv", "jurisdiction"),
        (FIRST_NATIONS_FILE, first_nations_totals, "first_nations_by_year.csv", "population_group"),
    ]:
        path = ROOT / "data/raw" / input_name
        with ZipFile(path) as book:
            counts, source_national, checks = collect(book)
        assert source_national == national, (input_name, "Published Australia totals differ from National")
        subtotals = Counter()
        for (year, _), count in counts.items():
            subtotals[year] += count
        assert all(subtotals[year] <= national[year] for year in YEARS)
        if args.write:
            output = PROCESSED / output_name
            with output.open("w", encoding="utf-8", newline="") as target:
                writer = csv.writer(target, lineterminator="\n")
                writer.writerow(["year", dimension, "hospitalisations"])
                writer.writerows((*key, count) for key, count in sorted(counts.items()))
            (ROOT / "web/data" / output_name).write_bytes(output.read_bytes())
        checks.update(
            sha256=hashlib.sha256(path.read_bytes()).hexdigest(),
            matched_published_australia_totals=len(source_national),
            export=output_name,
            export_rows=check_export(output_name, ["year", dimension], counts, args.knime_output),
        )
        report["workbooks"][input_name] = checks
    report_text = json.dumps(report, indent=2) + "\n"
    report_path = PROCESSED / "context_verification.json"
    if args.write:
        report_path.write_text(report_text, encoding="utf-8")
    else:
        assert json.loads(report_path.read_text(encoding="utf-8")) == report, "Context audit is out of date"
    print(report_text, end="")


if __name__ == "__main__":
    main()
