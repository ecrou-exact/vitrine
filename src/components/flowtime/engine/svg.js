import { extent, packEvents, timeTicks } from './model.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const WIDTH = 1200;
const MARGIN = 28;
const FONT = 'Arial, sans-serif';
const INK = '#243330';
const MUTED = '#526460';
const BORDER = '#dce5e1';

/**
 * @param {string} value
 */
function xmlText(value) {
  // XML 1.0 cannot represent control characters or unpaired surrogates.
  return value.replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '\uFFFD');
}

/**
 * @param {Document} doc
 * @param {object} state
 * @param {import('./flowtime.d.ts').BuiltinFlowtimeView} state.view
 * @param {import('./flowtime.d.ts').NormalizedEvent[]} state.events
 * @param {import('./flowtime.d.ts').Group[]} state.groups
 * @param {{start: number | null, end: number | null}} state.dateRange
 * @param {string} state.label
 * @param {string} state.timeZone
 * @param {(date: number) => string} state.formatDate
 * @param {(date: number) => string} state.formatTime
 * @param {(date: number) => string} state.formatSeconds
 */
export function renderSvg(
  doc,
  { view, events, groups, dateRange, label, timeZone, formatDate, formatTime, formatSeconds },
) {
  const measure = doc.createElement('canvas').getContext('2d');
  const svg = doc.createElementNS(SVG_NS, 'svg');
  const sources = new Map(groups.map((group) => [group.id, group]));
  const heading = {
    timeline: 'Timeline',
    combined: 'Combined timeline',
    feed: 'Chronological feed',
  }[view];

  /**
   * @param {string} type
   * @param {Record<string, string | number>} attributes
   * @param {string} [value]
   */
  function draw(type, attributes, value) {
    const node = doc.createElementNS(SVG_NS, type);
    for (const [name, attribute] of Object.entries(attributes))
      node.setAttribute(name, String(attribute));
    if (value !== undefined) node.textContent = value;
    svg.append(node);
    return node;
  }

  /** @param {string} id */
  function colorFor(id) {
    // Canvas accepts only colors, excluding SVG paint URLs and theme references.
    if (!measure) return '#7c8b92';
    measure.fillStyle = '#7c8b92';
    measure.fillStyle = sources.get(id)?.color ?? '#7c8b92';
    return String(measure.fillStyle);
  }

  /**
   * @param {string} value
   * @param {number} width
   * @param {number} size
   * @param {number} weight
   */
  function wrap(value, width, size, weight) {
    if (measure) measure.font = `${weight} ${size}px ${FONT}`;
    /** @param {string} line */
    const fits = (line) => (measure?.measureText(line).width ?? line.length * size) <= width;
    return xmlText(value)
      .split(/\r\n?|\n/u)
      .flatMap((paragraph) => {
        const lines = [];
        let line = '';
        for (const word of paragraph.trim().split(/\s+/u)) {
          const next = line ? `${line} ${word}` : word;
          if (fits(next)) {
            line = next;
            continue;
          }
          if (line) lines.push(line);
          line = '';
          if (fits(word)) {
            line = word;
            continue;
          }
          for (const character of word) {
            if (line && !fits(line + character)) {
              lines.push(line);
              line = '';
            }
            line += character;
          }
        }
        return [...lines, line];
      });
  }

  /**
   * @param {string[]} lines
   * @param {number} x
   * @param {number} y
   * @param {number} [size]
   * @param {number} [weight]
   * @param {string} [fill]
   * @param {string} [anchor]
   */
  function text(lines, x, y, size = 14, weight = 400, fill = INK, anchor = 'start') {
    for (const line of lines) {
      draw(
        'text',
        { x, y: y + size, 'font-size': size, 'font-weight': weight, fill, 'text-anchor': anchor },
        line,
      );
      y += size + 5;
    }
    return y;
  }

  /** @param {number} y */
  function renderFeed(y) {
    let previousDate = '';
    for (const event of events) {
      const date = formatDate(event.start);
      if (date !== previousDate) {
        y = text([date], MARGIN, y, 16, 700) + 8;
        previousDate = date;
      }
      draw('line', { x1: MARGIN, y1: y, x2: WIDTH - MARGIN, y2: y, stroke: BORDER });
      draw('circle', { cx: MARGIN + 71, cy: y + 23, r: 4, fill: colorFor(event.group) });
      text([formatTime(event.start)], MARGIN, y + 13, 13, 400, MUTED);
      const x = MARGIN + 92;
      const width = WIDTH - x - MARGIN;
      y = text(wrap(event.title, width, 15, 700), x, y + 12, 15, 700);
      y = text(
        wrap(sources.get(event.group)?.label ?? event.group, width, 12, 400),
        x,
        y,
        12,
        400,
        MUTED,
      );
      if (event.description) y = text(wrap(event.description, width, 14, 400), x, y + 4);
      y += 14;
    }
    return y;
  }

  /** @param {number} y */
  function renderTimeline(y) {
    const trackX = MARGIN + 170;
    const trackWidth = WIDTH - trackX - MARGIN;
    const cardWidth = 210;
    const [min, max] = extent(events);
    let from = dateRange.start ?? min;
    let to = dateRange.end ?? max;
    if (from === to) {
      from -= 500;
      to += 500;
    }
    const timeLabel = to - from <= 120000 ? formatSeconds : formatTime;
    const position = (/** @type {number} */ time) =>
      Math.max(0, Math.min(trackWidth, ((time - from) / (to - from)) * trackWidth));
    const ticks = timeTicks(from, to, trackWidth - 120);
    const lanes = new Map(
      groups.map((group) => [
        group.id,
        { label: group.label, events: /** @type {typeof events} */ ([]) },
      ]),
    );
    for (const event of events) lanes.get(event.group)?.events.push(event);

    y =
      text(
        [`${formatDate(from)} ${timeLabel(from)} — ${formatDate(to)} ${timeLabel(to)}`],
        MARGIN,
        y,
        13,
        400,
        MUTED,
      ) + 10;
    for (const tick of ticks) {
      const offset = position(tick);
      const anchor = offset < 42 ? 'start' : offset > trackWidth - 42 ? 'end' : 'middle';
      text([timeLabel(tick), formatDate(tick)], trackX + offset, y, 12, 400, MUTED, anchor);
    }
    y += 42;
    const rowsBySource =
      view === 'combined' ? [{ label: 'All events', events }] : [...lanes.values()];
    /** @param {{label: string, events: typeof events}} lane @param {number} y */
    function renderLane(lane, y) {
      /** @type {number[]} */
      const heights = [];
      /** @type {{ event: (typeof events)[number], x: number, row: number }[]} */
      const packed = packEvents(lane.events, from, to, trackWidth, cardWidth);
      const cards = packed.map((card) => {
        const details = [timeLabel(card.event.start)];
        if (view === 'combined')
          details.push(
            ...wrap(
              sources.get(card.event.group)?.label ?? card.event.group,
              cardWidth - 24,
              12,
              400,
            ),
          );
        const title = wrap(card.event.title, cardWidth - 24, 15, 700);
        const height = 20 + details.length * 17 + title.length * 20;
        heights[card.row] = Math.max(heights[card.row] ?? 0, height + 24);
        return { ...card, details, title, height };
      });
      const laneLabel = wrap(lane.label, trackX - MARGIN - 18, 15, 700);
      let bottom = y + 10;
      const rowTops = heights.map((height) => {
        const top = bottom;
        bottom += height;
        return top;
      });
      bottom = Math.max(bottom, y + 28 + laneLabel.length * 20);
      draw('line', { x1: MARGIN, y1: y, x2: WIDTH - MARGIN, y2: y, stroke: BORDER });
      for (const tick of ticks) {
        const x = trackX + position(tick);
        draw('line', { x1: x, y1: y, x2: x, y2: bottom, stroke: BORDER });
      }
      text(laneLabel, MARGIN, y + 14, 15, 700);
      for (const { event, x, row, details, title, height } of cards) {
        const color = colorFor(event.group);
        const top = rowTops[row];
        const start = trackX + position(event.start);
        if (event.end !== null) {
          draw('line', {
            x1: start,
            y1: top + 5,
            x2: trackX + position(event.end),
            y2: top + 5,
            stroke: color,
            'stroke-width': 3,
          });
        }
        draw('circle', { cx: start, cy: top + 5, r: 4, fill: color });
        const left = trackX + x;
        draw('rect', {
          x: left,
          y: top + 13,
          width: cardWidth,
          height,
          rx: 7,
          fill: '#f6f9f8',
          stroke: color,
        });
        const titleTop = text(details, left + 12, top + 21, 12, 400, MUTED);
        text(title, left + 12, titleTop, 15, 700);
      }
      return bottom;
    }

    for (const lane of rowsBySource) {
      if (lane.events.length) y = renderLane(lane, y);
    }
    return y;
  }

  svg.setAttribute('font-family', FONT);
  svg.setAttribute('role', 'img');
  draw('title', {}, xmlText(label));
  const background = draw('rect', { width: WIDTH, fill: '#fff' });
  let y = text(wrap(label, WIDTH - 2 * MARGIN, 26, 700), MARGIN, MARGIN, 26, 700);
  y =
    text(
      [`${heading} · ${events.length} ${events.length === 1 ? 'event' : 'events'} · ${timeZone}`],
      MARGIN,
      y + 4,
      14,
      400,
      MUTED,
    ) + 22;

  if (!events.length) y = text(['No matching events'], MARGIN, y);
  else y = view === 'feed' ? renderFeed(y) : renderTimeline(y);

  const height = y + MARGIN;
  background.setAttribute('height', String(height));
  svg.setAttribute('width', String(WIDTH));
  svg.setAttribute('height', String(height));
  svg.setAttribute('viewBox', `0 0 ${WIDTH} ${height}`);
  return new XMLSerializer().serializeToString(svg);
}
