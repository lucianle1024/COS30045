import { buildView, compareContext, DEFAULT_VIEW, loadContext, loadData, prepareStory } from './data.js';
import { drawComparison, drawMatrix, drawTrend, number, percent, signed } from './charts.js';

// GenAI assistance: keep story findings in sync with the comparison years and shared profile.
const element = id => document.getElementById(id);
const from = element('from-year');
const to = element('to-year');
const detail = element('detail-year');
const group = element('road-user');
const metric = element('age-metric');
const state = { ...DEFAULT_VIEW };
let story;
let context;

function setText(id, value) {
  const e = element(id);
  if (e.textContent !== String(value)) e.textContent = value;
}

function fillOptions(select, values) {
  d3.select(select).selectAll('option').data(values).join('option')
    .attr('value', d => d).text(d => d);
}

function selectRoadUser(roadUser) {
  if (state.roadUser === roadUser) return;
  state.roadUser = roadUser;
  render();
}

function signedPercent(value) {
  return (value > 0 ? '+' : '') + percent(value);
}

function describeChange(change) {
  if (change.delta === 0) return 'stayed at ' + number(change.before);
  const verb = change.delta > 0 ? 'rose' : 'fell';
  const share = change.share === null ? '' : ' (' + signedPercent(change.share) + ')';
  return verb + ' from ' + number(change.before) + ' to ' + number(change.after) + share;
}

function fillTable(id, rows) {
  d3.select('#' + id + ' tbody').selectAll('tr').data(rows).join(enter => {
    const row = enter.append('tr');
    row.append('th').attr('scope', 'row');
    return row;
  }).each(function(row) {
    const tr = d3.select(this);
    tr.select('th').text(row[0]);
    tr.selectAll('td').data(row.slice(1)).join('td').text(d => d);
  });
}

function showProfile(id, rows, view, measure, tone, max) {
  const selected = rows.find(row => row.roadUser === view.roadUser);
  const units = measure === 'count' ? 'hospitalisations' : 'share within each road user';
  setText(id + '-caption', view.roadUser + ' selected · ' + view.detailYear + ' profile · ' + units);
  const highest = selected.cells.reduce((a, b) => b.count > a.count ? b : a);
  const tied = selected.cells.filter(cell => cell.count === highest.count);
  const categories = tied.map(cell => id === 'event' ? cell.key :
    cell.key === 'Missing' ? 'Unknown age' : 'Ages ' + cell.label).join(', ');
  const counts = number(highest.count) + ' of ' + number(selected.total);
  const share = percent(highest.share);
  const finding = measure === 'count'
    ? counts + ' hospitalisations (' + share + ')'
    : share + ' of hospitalisations (' + counts + ')';
  setText(id + '-insight', selected.total === 0
    ? view.roadUser + ' had zero recorded hospitalisations in ' + view.detailYear + '.'
    : categories + (tied.length === 1 ? ' accounted for ' : ' each accounted for ') + finding + '.');
  drawMatrix(id, rows, {
    selected: view.roadUser, selectRoadUser, metric: measure, tone, max,
  });
  d3.select('#' + id + '-table caption').text(view.roadUser + ' · ' + view.detailYear +
    ' · ' + number(selected.total) + ' hospitalisations');
  fillTable(id + '-table', selected.cells.map(cell => [
    id === 'event' ? cell.key : cell.label, number(cell.count), percent(cell.share),
  ]));
}

function renderContext(view) {
  if (!context) return;
  const comparisons = compareContext(context, view.from, view.to);
  setText('context-years', 'Recorded hospitalisations in ' + view.from + ' and ' + view.to + '. These years follow Compare.');
  element('context-break').hidden = view.breaks.length === 0;
  setText('context-break', 'Read comparisons across the reporting breaks in ' + view.breaks.join(' and ') + ' with care.');
  const residenceExamples = comparisons.jurisdictions.filter(row => ['Victoria', 'Queensland'].includes(row.label));
  setText('jurisdictions-insight', residenceExamples.map(row =>
    'Among residents of ' + row.label + ', the count ' + describeChange(row) + '.').join(' '));
  const firstNations = comparisons.populations[0];
  setText('populations-insight', 'For ' + firstNations.label + ', the count ' + describeChange(firstNations) + '.');
  for (const [id, rows] of Object.entries(comparisons)) {
    setText(id + '-from', view.from);
    setText(id + '-to', view.to);
    fillTable(id, rows.map(row => [row.label, number(row.before), number(row.after), signed(row.delta)]));
  }
}

async function showContext() {
  try {
    context = await loadContext(story.national);
    renderContext(buildView(story, state));
    element('context-tables').hidden = false;
  } catch {
    setText('context-years', 'The two context tables could not be loaded.');
  }
}

function render() {
  const view = buildView(story, state);
  element('chart-tooltip').hidden = true;
  for (const option of from.options) option.disabled = Number(option.value) >= view.to;
  for (const option of to.options) option.disabled = Number(option.value) <= view.from;
  from.value = view.from;
  to.value = view.to;
  detail.value = view.detailYear;
  group.value = view.roadUser;
  metric.value = view.ageMetric;

  const selected = view.comparison.find(row => row.roadUser === view.roadUser);
  setText('overview-years', view.from + ' and ' + view.to);
  setText('overview-insight', 'From ' + view.from + ' to ' + view.to + ', recorded hospitalisations across Australia ' +
    describeChange(view.national) + '.');
  setText('compare-insight', 'Between ' + view.from + ' and ' + view.to + ', the national total ' +
    describeChange(view.national) + '. For ' + view.roadUser + ', hospitalisations ' + describeChange(selected) + '.');
  setText('compare-caption', 'Hospitalisations by road user, ' + view.from + ' and ' + view.to);
  setText('from-label', view.from);
  setText('to-label', view.to);
  setText('table-from', view.from);
  setText('table-to', view.to);
  element('reporting-break').hidden = view.breaks.length === 0;
  setText('reporting-break', view.breaks.length
    ? 'This comparison crosses a reporting break in ' + view.breaks.join(' and ') + '.'
    : '');
  setText('selection-status', view.roadUser + ' · ' + view.detailYear + ' · ' +
    number(view.ages.find(row => row.roadUser === view.roadUser).total) + ' hospitalisations');

  drawTrend(view);
  drawComparison(view, selectRoadUser);
  showProfile('event', view.events, view, 'share', '#244d68', 1);
  showProfile('age', view.ages, view, view.ageMetric, '#176a62', view.ageMetric === 'count' ? view.ageMax : 1);
  fillTable('comparison-table', view.comparison.map(row => [
    row.roadUser, number(row.before), number(row.after), signed(row.delta), signedPercent(row.share),
  ]));
  renderContext(view);
}

element('reload').addEventListener('click', () => location.reload());
try {
  story = prepareStory(await loadData());
  const initial = buildView(story, DEFAULT_VIEW);
  const cyclist = initial.comparison.find(row => row.roadUser === DEFAULT_VIEW.roadUser);
  for (const [id, change] of [['national', initial.national], ['cyclist', cyclist]]) {
    setText('hero-' + id, signedPercent(change.share));
    setText('hero-' + id + '-count', number(change.before) + ' → ' + number(change.after));
  }
  [from, to, detail].forEach(select => fillOptions(select, story.years));
  fillOptions(group, story.roadUsers);
  [from, to, detail, metric].forEach((select, index) => {
    const field = ['from', 'to', 'detailYear', 'ageMetric'][index];
    select.addEventListener('change', () => {
      state[field] = field === 'ageMetric' ? select.value : Number(select.value);
      render();
    });
  });
  group.addEventListener('change', () => selectRoadUser(group.value));
  element('reset').addEventListener('click', () => { Object.assign(state, DEFAULT_VIEW); render(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') element('chart-tooltip').hidden = true;
  });
  element('loading').hidden = true;
  element('story').hidden = false;
  fillTable('trend-table', initial.trend.map(d => [d.year, number(d.count)]));
  render();
  void showContext();

  let width = element('trend-chart').clientWidth;
  let frame;
  new ResizeObserver(([entry]) => {
    const next = Math.round(entry.contentRect.width);
    if (next === width) return;
    width = next;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(render);
  }).observe(element('trend-chart'));
} catch (error) {
  console.error(error);
  element('loading').hidden = true;
  element('story').hidden = true;
  element('load-error').hidden = false;
  setText('error-detail', location.protocol === 'file:'
    ? 'Start a local HTTP server to load the website and its CSV files.'
    : 'Check that all four National CSV files are present and match the expected columns and totals.');
}
