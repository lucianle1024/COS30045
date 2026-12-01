import { BREAKS } from './data.js';

// GenAI assistance: draw comparison marks and bind the two profile matrices to the shared selection.
const navy = '#244d68';
const rust = '#a74527';
export const number = d3.format(',');
export const percent = value => value === null ? 'n/a' : d3.format('.1%')(value);
export const signed = value => value > 0 ? '+' + number(value) : number(value);
const tooltip = document.querySelector('#chart-tooltip');

function chart(id, label, height) {
  const host = document.querySelector(id);
  const width = Math.max(240, host.clientWidth);
  const svg = d3.select(host).selectAll('svg').data([null]).join('svg')
    .attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height])
    .attr('role', 'group').attr('aria-label', label);
  svg.selectAll('title').data([label]).join('title').text(value => value);
  return { svg, width };
}

function explain(selection, text) {
  function position(event) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX ?? box.right;
    const y = event.clientY ?? box.top;
    tooltip.style.left = Math.max(12, Math.min(x + 12, window.innerWidth - tooltip.offsetWidth - 12)) + 'px';
    tooltip.style.top = Math.max(12, Math.min(y + 14, window.innerHeight - tooltip.offsetHeight - 12)) + 'px';
  }
  selection.on('pointerenter.tip focus.tip', (event, value) => {
    tooltip.textContent = text(value);
    tooltip.hidden = false;
    position(event);
  }).on('pointermove.tip', position)
    .on('pointerleave.tip blur.tip', () => { tooltip.hidden = true; });
}

function axis(svg, className, transform, axisGenerator) {
  svg.selectAll('g.' + className).data([null]).join('g')
    .attr('class', className + ' axis').attr('transform', transform).call(axisGenerator);
}

export function drawTrend(view) {
  const height = 270;
  const { svg, width } = chart('#trend-chart', 'National annual hospitalisations', height);
  const m = { left: 50, right: 22, top: 38, bottom: 30 };
  const x = d3.scaleLinear(d3.extent(view.trend, d => d.year), [m.left, width - m.right]);
  const y = d3.scaleLinear([0, d3.max(view.trend, d => d.count) * 1.12], [height - m.bottom, m.top]).nice();
  axis(svg, 'grid', 'translate(' + m.left + ',0)',
    d3.axisLeft(y).ticks(4).tickSize(-(width - m.left - m.right)).tickFormat(''));
  axis(svg, 'x-axis', 'translate(0,' + (height - m.bottom) + ')',
    d3.axisBottom(x).tickValues(view.trend.filter((d, i) => width > 560 || i % 2 === 0).map(d => d.year))
      .tickFormat(d3.format('d')).tickSizeOuter(0));
  axis(svg, 'y-axis', 'translate(' + m.left + ',0)',
    d3.axisLeft(y).ticks(4).tickFormat(d3.format('~s')).tickSize(0).tickPadding(8));
  svg.selectAll('line.break').data(BREAKS).join('line').attr('class', 'break')
    .attr('x1', d => x(d)).attr('x2', d => x(d)).attr('y1', m.top - 12).attr('y2', height - m.bottom)
    .attr('stroke', '#a7afad').attr('stroke-dasharray', '4 4');
  svg.selectAll('text.break-label').data(BREAKS).join('text').attr('class', 'break-label')
    .attr('x', d => x(d)).attr('y', 17).attr('text-anchor', 'middle').text(d => d + ' break');
  const segments = [
    view.trend.filter(d => d.year < BREAKS[0]),
    view.trend.filter(d => d.year >= BREAKS[0] && d.year < BREAKS[1]),
    view.trend.filter(d => d.year >= BREAKS[1]),
  ];
  svg.selectAll('path.trend-line').data(segments).join('path').attr('class', 'trend-line')
    .attr('fill', 'none').attr('stroke', navy).attr('stroke-width', 2.5)
    .attr('d', d3.line().x(d => x(d.year)).y(d => y(d.count)));
  const points = svg.selectAll('circle.year-point').data(view.trend, d => d.year).join('circle')
    .attr('class', 'year-point').attr('cx', d => x(d.year)).attr('cy', d => y(d.count))
    .attr('r', d => d.year === view.from || d.year === view.to ? 6.5 : 4)
    .attr('fill', d => d.year === view.to ? rust : navy).attr('stroke', '#fff').attr('stroke-width', 1.5);
  explain(points, d => d.year + ' · ' + number(d.count) + ' hospitalisations');
}

function wrapLabel(value, limit) {
  const lines = [''];
  for (const word of value.split(' ')) {
    if (lines.at(-1).length + word.length + 1 > limit && lines.length < 2) lines.push('');
    lines[lines.length - 1] += (lines.at(-1) ? ' ' : '') + word;
  }
  return lines;
}

export function drawComparison(view, selectRoadUser) {
  const rowHeight = 33;
  const height = view.comparison.length * rowHeight + 56;
  const { svg, width } = chart('#comparison-chart', 'Dumbbell chart of road-user hospitalisations', height);
  const narrow = width < 530;
  const m = { left: narrow ? 117 : 216, right: narrow ? 54 : 92, top: 19, bottom: 32 };
  const x = d3.scaleLinear([0, view.comparisonMax], [m.left, width - m.right]).nice();
  axis(svg, 'x-axis', 'translate(0,' + (height - m.bottom) + ')',
    d3.axisBottom(x).ticks(narrow ? 2 : 6).tickSizeOuter(0).tickFormat(d3.format('~s')));
  svg.selectAll('text.delta-heading').data(['Change']).join('text').attr('class', 'delta-heading')
    .attr('x', width - 8).attr('y', 12).attr('text-anchor', 'end').text(d => d);
  const rows = svg.selectAll('g.comparison-row').data(view.comparison, d => d.roadUser).join(enter => {
    const group = enter.append('g').attr('class', 'comparison-row');
    group.append('rect').attr('class', 'hit-area').attr('rx', 3);
    group.append('text').attr('class', 'category');
    group.append('line').attr('class', 'connector');
    group.append('circle').attr('class', 'earlier');
    group.append('path').attr('class', 'later');
    group.append('text').attr('class', 'change');
    return group;
  }).attr('transform', (d, i) => 'translate(0,' + (m.top + i * rowHeight + 16) + ')')
    .attr('tabindex', 0).attr('role', 'button').attr('data-road-user', d => d.roadUser)
    .attr('aria-label', d => d.roadUser + ': ' + number(d.before) + ' in ' + view.from +
      ', ' + number(d.after) + ' in ' + view.to + '. Change ' + signed(d.delta) + '.')
    .attr('aria-pressed', d => d.roadUser === view.roadUser)
    .on('click', (event, d) => selectRoadUser(d.roadUser))
    .on('keydown', (event, d) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        selectRoadUser(d.roadUser);
      }
    });
  rows.select('.hit-area').attr('x', 1).attr('y', -15.5).attr('width', width - 2).attr('height', 31);
  rows.select('.category').each(function(d) {
    const lines = wrapLabel(d.roadUser, narrow ? 17 : 29);
    d3.select(this).selectAll('tspan').data(lines).join('tspan')
      .attr('x', 8).attr('y', (line, i) => lines.length === 1 ? 4 : -3 + i * 13).text(line => line);
  });
  rows.select('.connector').attr('x1', d => x(d.before)).attr('x2', d => x(d.after))
    .attr('stroke', '#85959e').attr('stroke-width', 2);
  rows.select('.earlier').attr('cx', d => x(d.before)).attr('r', 6.5).attr('fill', navy);
  rows.select('.later').attr('transform', d => 'translate(' + x(d.after) + ',0)')
    .attr('d', d3.symbol(d3.symbolDiamond, 48)()).attr('fill', rust).attr('stroke', '#fff').attr('stroke-width', 1);
  rows.select('.change').attr('x', width - 8).attr('y', 4).attr('text-anchor', 'end').text(d => signed(d.delta));
  explain(rows, d => d.roadUser + ' · ' + view.from + ': ' + number(d.before) + ' · ' + view.to + ': ' +
    number(d.after) + ' · ' + signed(d.delta) + ' (' + percent(d.share) + ')');
}

function textColor(color) {
  const { r, g, b } = d3.rgb(color);
  const linear = value => value <= 10 ? value / 3294.6 : ((value / 255 + .055) / 1.055) ** 2.4;
  const luminance = .2126 * linear(r) + .7152 * linear(g) + .0722 * linear(b);
  return luminance > .179 ? '#000' : '#fff';
}

export function drawMatrix(id, rows, { selected, selectRoadUser, metric, max, tone }) {
  const table = d3.select('#' + id + '-matrix');
  const label = d => d.key === 'Missing' ? d.label : d.key;
  const color = d3.scaleSequential([0, max], d3.interpolateRgb('#f2f5f7', tone)).clamp(true);
  const display = metric === 'count' ? number : percent;
  const colors = value => value === null ? '#e3e6e7' : color(value);
  const head = table.select('thead').selectAll('tr').data([null]).join('tr');
  head.selectAll('th').data([{ key: 'Road user', label: 'Road user' }, ...rows[0].cells], d => d.key)
    .join('th').attr('scope', 'col').attr('title', label).text(d => d.label);

  const body = table.select('tbody').selectAll('tr').data(rows, d => d.roadUser).join(enter => {
    const row = enter.append('tr');
    row.append('th').attr('scope', 'row').append('button').attr('type', 'button');
    return row;
  }).classed('selected', d => d.roadUser === selected);
  body.select('button').attr('aria-pressed', d => d.roadUser === selected)
    .attr('data-road-user', d => d.roadUser)
    .on('click', (event, d) => selectRoadUser(d.roadUser)).text(d => d.roadUser);

  const cells = body.selectAll('td').data(d => d.cells, d => d.key).join('td')
    .attr('data-category', d => d.key)
    .attr('title', d => label(d) + ': ' + number(d.count) + ' hospitalisations (' + percent(d.share) + ')')
    .style('background-color', d => colors(d[metric]))
    .style('color', d => textColor(colors(d[metric])))
    .text(d => display(d[metric]));
  explain(cells, d => label(d) + ' · ' + number(d.count) + ' hospitalisations · ' + percent(d.share));

  const steps = metric === 'count' ? [0, Math.round(max / 2), max] : [0, .25, .5, .75, 1];
  const legend = d3.select('#' + id + '-legend').selectAll('li').data(steps).join(enter => {
    const li = enter.append('li');
    li.append('i').attr('class', 'swatch').attr('aria-hidden', true);
    li.append('span');
    return li;
  });
  legend.select('i').style('background-color', d => color(d));
  legend.select('span').text(d => metric === 'share' ? d3.format('.0%')(d) : number(d));
}
