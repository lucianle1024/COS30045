import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { buildView, compareContext, DEFAULT_VIEW, parseRow, prepareContext, prepareStory, validateData } from '../web/data.js';

// AI assistance: check the real CSVs and the comparison/profile calculations they drive.
const context = {};
vm.runInNewContext(readFileSync(new URL('../web/vendor/d3.v7.min.js', import.meta.url), 'utf8'), context);
const read = name => Array.from(context.d3.csvParse(
  readFileSync(new URL('../data/processed/' + name, import.meta.url), 'utf8'), parseRow
));
const data = {
  annual: read('annual_totals.csv'),
  road: read('road_user_by_year.csv'),
  demographic: read('age_sex_by_road_user.csv'),
  counterparty: read('counterparty_by_road_user.csv'),
};
const story = prepareStory(validateData(data));
const build = (state = {}) => buildView(story, { ...DEFAULT_VIEW, ...state });

test('four verified National outputs load and reconcile', () => {
  assert.equal(validateData(data), data);
  assert.deepEqual([data.annual.length, data.road.length, data.demographic.length, data.counterparty.length],
    [11, 132, 1683, 996]);
  assert.equal(story.national.get(2011), 34033);
  assert.equal(story.national.get(2021), 39505);
});

test('default demo uses the published years and verified counts', () => {
  const view = build();
  assert.deepEqual([view.national.before, view.national.after, view.national.delta], [39866, 37966, -1900]);
  const cyclist = view.comparison.find(row => row.roadUser === 'Pedal cyclist');
  assert.deepEqual([cyclist.before, cyclist.after, cyclist.delta], [7302, 8332, 1030]);
  const event = view.events.find(row => row.roadUser === 'Pedal cyclist');
  const age = view.ages.find(row => row.roadUser === 'Pedal cyclist');
  assert.equal(event.total, 8163);
  assert.equal(event.cells.find(cell => cell.label === 'Non-collision').share, 3705 / 8163);
  assert.equal(age.cells.find(cell => cell.key === '40-64').share, 3393 / 8163);
});

test('comparison years stay separate from the profile year and keep road-user order', () => {
  const initial = build();
  const change = build({ from: 2016, to: 2021, roadUser: 'Car passenger' });
  assert.deepEqual(change.breaks, [2017]);
  assert.deepEqual(change.events, initial.events);
  assert.deepEqual(change.comparison.map(row => row.roadUser), initial.comparison.map(row => row.roadUser));
  assert.deepEqual(build({ detailYear: 2018 }).comparison, initial.comparison);
  assert.notDeepEqual(build({ detailYear: 2018 }).events, initial.events);
  assert.throws(() => build({ from: 2020, to: 2020 }));
  assert.throws(() => build({ detailYear: 2022 }));
  assert.throws(() => build({ roadUser: 'Invalid choice' }));
});

test('every year and road-user profile retains its total including unknown age', () => {
  let unknown = 0;
  for (const year of story.years) {
    const view = build({ detailYear: year });
    for (const row of [...view.events, ...view.ages]) {
      const total = data.road.find(d => d.year === year && d.road_user === row.roadUser).hospitalisations;
      assert.equal(row.total, total);
      assert.equal(row.cells.reduce((sum, d) => sum + d.count, 0), total);
    }
    unknown += view.ages.reduce((sum, row) => sum + row.cells.find(d => d.key === 'Missing').count, 0);
  }
  assert.equal(unknown, 1);
  assert.equal(data.demographic.filter(row => row.sex === 'intersex or indeterminate or missing')
    .reduce((sum, row) => sum + row.hospitalisations, 0), 15);
});

test('zero baselines and zero profile denominators do not invent percentages', () => {
  const zero = { ...story, counts: new Map(story.counts) };
  zero.counts.set(JSON.stringify([2019, 'Pedal cyclist']), 0);
  zero.counts.set(JSON.stringify([2021, 'Pedal cyclist']), 0);
  const view = buildView(zero, DEFAULT_VIEW);
  assert.equal(view.comparison.find(row => row.roadUser === 'Pedal cyclist').share, null);
  assert.ok(view.events.find(row => row.roadUser === 'Pedal cyclist').cells.every(cell => cell.share === null));
});

test('blank, fractional and negative counts are rejected while zero remains valid', () => {
  for (const hospitalisations of ['', '   ', '-1', '1.5', 'NaN', '9007199254740992']) {
    assert.throws(() => parseRow({ year: '2021', hospitalisations }));
  }
  assert.equal(parseRow({ year: '2021', hospitalisations: '0' }).hospitalisations, 0);
  assert.throws(() => parseRow({ year: ' ', hospitalisations: '1' }));
  assert.throws(() => parseRow({ year: '2022', hospitalisations: '1' }));
});

test('duplicate, unrecognised and conflicting detail rows fail validation', () => {
  assert.throws(() => validateData({ ...data, annual: [...data.annual, data.annual[0]] }));
  assert.throws(() => validateData({ ...data, road: [...data.road, data.road[0]] }));
  assert.throws(() => validateData({ ...data, counterparty: [...data.counterparty, data.counterparty[0]] }));
  const countChanged = rows => rows.map((row, i) => i === 0 ? { ...row, hospitalisations: row.hospitalisations + 1 } : row);
  assert.throws(() => validateData({ ...data, demographic: countChanged(data.demographic) }));
  assert.throws(() => validateData({ ...data, counterparty: countChanged(data.counterparty) }));
  assert.throws(() => validateData({
    ...data, counterparty: [{ ...data.counterparty[0], counterparty: 'Invalid' }, ...data.counterparty.slice(1)],
  }));
});

test('the context tables reproduce the two sources and follow the comparison years', () => {
  const context = prepareContext(read('jurisdiction_by_year.csv'), read('first_nations_by_year.csv'), story.national);
  const view = compareContext(context, 2019, 2020);
  const vic = view.jurisdictions.find(row => row.label === 'Victoria');
  const firstNations = view.populations[0];
  assert.equal(view.jurisdictions.length, 8);
  assert.equal(view.populations.length, 2);
  assert.deepEqual([vic.before, vic.after, vic.delta], [11392, 9884, -1508]);
  assert.deepEqual([firstNations.before, firstNations.after, firstNations.delta], [1856, 2290, 434]);
  assert.equal(compareContext(context, 2020, 2021).populations[0].delta, -70);
});

test('context fails on incomplete, duplicate and excessive counts', () => {
  const states = read('jurisdiction_by_year.csv');
  const groups = read('first_nations_by_year.csv');
  assert.throws(() => prepareContext(states.slice(1), groups, story.national));
  assert.throws(() => prepareContext(states, [...groups, groups[0]], story.national));
  const overCount = groups.map((row, i) => i === 0 ? { ...row, hospitalisations: 50000 } : row);
  assert.throws(() => prepareContext(states, overCount, story.national));
});
