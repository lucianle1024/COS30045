// GenAI assistance: validate the published aggregates and derive linked views.
export const AGE_GROUPS = ['0-7', '8-16', '17-25', '26-39', '40-64', '65-74', '75+', 'Missing'];
export const BREAKS = [2012, 2017];
export const DEFAULT_VIEW = Object.freeze({
  from: 2019, to: 2020, detailYear: 2021, roadUser: 'Pedal cyclist', ageMetric: 'share',
});
export const EVENT_COLUMNS = [
  { key: 'Car, pick-up truck or van', label: 'Car / van' },
  { key: '2- or 3- wheeled motor vehicle', label: '2/3-wheel motor' },
  { key: 'Pedal cycle', label: 'Pedal cycle' },
  { key: 'Pedestrian or animal', label: 'Person / animal' },
  { key: 'Heavy transport vehicle or bus', label: 'Heavy / bus' },
  { key: 'Train', label: 'Train' },
  { key: 'Other non-motor vehicle', label: 'Other non-motor' },
  { key: 'Fixed or stationary object', label: 'Fixed object' },
  { key: 'Non-collision transport accident', label: 'Non-collision' },
  { key: 'Other and unspecified transport accidents', label: 'Other / unspecified' },
];
const JURISDICTIONS = {
  NSW: 'New South Wales', Vic: 'Victoria', Qld: 'Queensland', SA: 'South Australia',
  WA: 'Western Australia', Tas: 'Tasmania', NT: 'Northern Territory', ACT: 'Australian Capital Territory',
};
const POPULATION_GROUPS = {
  'First Nations people': 'First Nations peoples',
  'Non-Indigenous': 'Non-Indigenous Australians',
};
const SOURCE_SEXES = ['Male', 'Female', 'intersex or indeterminate or missing'];
const key = (...parts) => JSON.stringify(parts);
const add = (map, k, count) => map.set(k, (map.get(k) ?? 0) + count);

export function parseRow(row) {
  if (!String(row.year ?? '').trim() || !String(row.hospitalisations ?? '').trim()) {
    throw new Error('A year or count is missing.');
  }
  const year = Number(row.year);
  const hospitalisations = Number(row.hospitalisations);
  if (!Number.isInteger(year) || year < 2011 || year > 2021 ||
      !Number.isSafeInteger(hospitalisations) || hospitalisations < 0) {
    throw new Error('A year or hospitalisation count is invalid.');
  }
  return { ...row, year, hospitalisations };
}

export function validateData(data) {
  const annual = new Map();
  const road = new Map();
  const roadAnnual = new Map();
  const roadUsers = new Set();
  for (const row of data.annual) {
    if (annual.has(row.year)) throw new Error('Duplicate annual total.');
    annual.set(row.year, row.hospitalisations);
  }
  for (const row of data.road) {
    const k = key(row.year, row.road_user);
    if (!annual.has(row.year) || !row.road_user || road.has(k)) {
      throw new Error('Invalid or duplicate road-user record.');
    }
    road.set(k, row.hospitalisations);
    roadUsers.add(row.road_user);
    add(roadAnnual, row.year, row.hospitalisations);
  }
  if (!annual.size || !roadUsers.size || road.size !== annual.size * roadUsers.size) {
    throw new Error('The dataset does not cover the same road users in every year.');
  }
  for (const [year, total] of annual) {
    if (roadAnnual.get(year) !== total) throw new Error('Road-user totals do not reconcile.');
  }

  for (const [rows, dimensions, allowed] of [
    [data.demographic, ['age_group', 'sex'], [AGE_GROUPS, SOURCE_SEXES]],
    [data.counterparty, ['counterparty'], [EVENT_COLUMNS.map(column => column.key)]],
  ]) {
    const totals = new Map();
    const seen = new Set();
    for (const row of rows) {
      const group = key(row.year, row.road_user);
      const values = dimensions.map(column => row[column]);
      const cell = key(row.year, row.road_user, ...values);
      if (!road.has(group) || seen.has(cell) || values.some((value, i) => !allowed[i].includes(value))) {
        throw new Error('Invalid or duplicate profile record.');
      }
      seen.add(cell);
      add(totals, group, row.hospitalisations);
    }
    for (const [group, count] of road) {
      if (totals.get(group) !== count) throw new Error('Profile totals do not reconcile.');
    }
  }
  return data;
}

export async function loadData() {
  const [annual, road, demographic, counterparty] = await Promise.all([
    d3.csv('data/annual_totals.csv', parseRow),
    d3.csv('data/road_user_by_year.csv', parseRow),
    d3.csv('data/age_sex_by_road_user.csv', parseRow),
    d3.csv('data/counterparty_by_road_user.csv', parseRow),
  ]);
  return validateData({ annual, road, demographic, counterparty });
}

export async function loadContext(national) {
  const [jurisdictions, populations] = await Promise.all([
    d3.csv('data/jurisdiction_by_year.csv', parseRow),
    d3.csv('data/first_nations_by_year.csv', parseRow),
  ]);
  return prepareContext(jurisdictions, populations, national);
}

export function prepareContext(jurisdictions, populations, national) {
  return {
    jurisdictions: contextGroups(jurisdictions, 'jurisdiction', JURISDICTIONS, national),
    populations: contextGroups(populations, 'population_group', POPULATION_GROUPS, national),
  };
}

function contextGroups(rows, dimension, labels, national) {
  const records = new Map();
  const totals = new Map();
  for (const row of rows) {
    const code = row[dimension];
    const record = key(row.year, code);
    if (!Object.hasOwn(labels, code) || !national.has(row.year) || records.has(record)) {
      throw new Error('An additional workbook record has an invalid or duplicate key.');
    }
    records.set(record, row.hospitalisations);
    add(totals, row.year, row.hospitalisations);
  }
  const groups = Object.entries(labels);
  if (records.size !== groups.length * national.size ||
      [...totals].some(([year, count]) => count > national.get(year))) {
    throw new Error('The additional workbook records do not reconcile with their published scope.');
  }
  return groups.map(([code, label]) => ({
    label,
    counts: new Map([...national.keys()].map(year => [year, records.get(key(year, code))])),
  }));
}

export function compareContext(context, from, to) {
  const compare = rows => rows.map(({ label, counts }) => ({
    label, ...change(counts.get(from), counts.get(to)),
  }));
  return { jurisdictions: compare(context.jurisdictions), populations: compare(context.populations) };
}

export function getRoadUsers(data) {
  return data.road.filter(row => row.year === DEFAULT_VIEW.from).slice()
    .sort((a, b) => b.hospitalisations - a.hospitalisations || a.road_user.localeCompare(b.road_user))
    .map(row => row.road_user);
}

function aggregate(rows, dimension) {
  const values = new Map();
  for (const row of rows) add(values, key(row.year, row.road_user, row[dimension]), row.hospitalisations);
  return values;
}

export function prepareStory(data) {
  return {
    years: data.annual.map(row => row.year).sort((a, b) => a - b),
    roadUsers: getRoadUsers(data),
    national: new Map(data.annual.map(row => [row.year, row.hospitalisations])),
    counts: new Map(data.road.map(row => [key(row.year, row.road_user), row.hospitalisations])),
    events: aggregate(data.counterparty, 'counterparty'),
    ages: aggregate(data.demographic, 'age_group'),
  };
}

function change(before, after) {
  return { before, after, delta: after - before, share: before === 0 ? null : (after - before) / before };
}

function profile(roadUsers, year, source, totals, columns) {
  return roadUsers.map(roadUser => {
    const total = totals.get(key(year, roadUser));
    const cells = columns.map(column => {
      // Reconciled sparse National aggregates omit some zero combinations.
      const count = source.get(key(year, roadUser, column.key)) ?? 0;
      return { ...column, count, share: total === 0 ? null : count / total };
    });
    return { roadUser, total, cells };
  });
}

export function buildView(story, { from, to, detailYear, roadUser, ageMetric }) {
  const { years, roadUsers, national, counts, events, ages } = story;
  if (!years.includes(from) || !years.includes(to) || from >= to ||
      !years.includes(detailYear) || !roadUsers.includes(roadUser) ||
      !['count', 'share'].includes(ageMetric)) {
    throw new Error('The selected comparison or profile is unavailable.');
  }
  const ageColumns = AGE_GROUPS.map(value => ({ key: value, label: value === 'Missing' ? 'Unknown' : value }));
  return {
    from, to, detailYear, roadUser, ageMetric,
    trend: years.map(year => ({ year, count: national.get(year) })),
    national: change(national.get(from), national.get(to)),
    comparison: roadUsers.map(user => ({ roadUser: user, ...change(counts.get(key(from, user)), counts.get(key(to, user))) })),
    breaks: BREAKS.filter(year => from < year && year <= to),
    comparisonMax: Math.max(1, ...counts.values()),
    ageMax: Math.max(1, ...ages.values()),
    events: profile(roadUsers, detailYear, events, counts, EVENT_COLUMNS),
    ages: profile(roadUsers, detailYear, ages, counts, ageColumns),
  };
}
