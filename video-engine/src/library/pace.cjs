// Pace check: in the first minute, something new should appear on screen every 3–4 seconds.
// Usage (from video-engine):  node src/library/pace.cjs <episode.json> [--first 60] [--max 4]
// Counts as "new": a new shot, a text card/overlay, or a punch-in zoom (when data.punch is on).

function punchCuts(start, end, punch) {
  const cuts = [];
  if (!punch) return cuts;
  const p = { until: 60, every: 3, ...(punch === true ? {} : punch) };
  const len = end - start;
  if (len <= p.every * 1.3) return cuts;
  const n = Math.round(len / p.every);
  const step = len / n;
  for (let k = 1; k < n; k++) if (start + k * step < p.until) cuts.push(start + k * step);
  return cuts;
}

function paceReport(input, { first = 60, max = 4 } = {}) {
  const data = input.data ?? input.props?.data ?? input;
  const scenes = data.scenes ?? [];
  const changes = new Set([0]);
  for (const s of scenes) {
    changes.add(+s.from.toFixed(2));
    const still = !('look' in s && s.look) && !s.dive;
    if (s.dive)
      s.dive.forEach(
        (_, i) => i && changes.add(+(s.from + ((s.to - s.from) * i) / s.dive.length).toFixed(2)),
      );
    if (still) for (const c of punchCuts(s.from, s.to, data.punch)) changes.add(+c.toFixed(2));
  }
  for (const o of data.overlays ?? []) {
    changes.add(+o.from.toFixed(2));
    if (o.to < (data.duration ?? Infinity)) changes.add(+o.to.toFixed(2));
  }
  const end = Math.min(first, data.duration ?? first);
  const times = [...changes].filter((t) => t <= end).sort((a, b) => a - b);
  if (times.at(-1) < end) times.push(end);
  const gaps = [];
  for (let i = 1; i < times.length; i++) {
    const g = times[i] - times[i - 1];
    if (g > max + 0.05) gaps.push({ from: times[i - 1], to: times[i], seconds: +g.toFixed(2) });
  }
  const opening = scenes.filter((s) => s.from < end);
  const avg = opening.length ? end / opening.length : 0;
  return {
    ok: gaps.length === 0,
    gaps,
    changes: times.length - 1,
    shots: opening.length,
    averageShot: +avg.toFixed(2),
  };
}

module.exports = { paceReport, punchCuts };

if (require.main === module) {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith('--'));
  const opt = (k, d) => (args.includes(k) ? +args[args.indexOf(k) + 1] : d);
  if (!file) {
    console.log('Usage: node src/library/pace.cjs <episode.json> [--first 60] [--max 4]');
    process.exit(2);
  }
  const first = opt('--first', 60),
    max = opt('--max', 4);
  const r = paceReport(require(require('node:path').resolve(file)), { first, max });
  console.log(
    `First ${first} s: ${r.shots} shots, ${r.changes} visual changes, average shot ${r.averageShot} s.`,
  );
  if (r.ok) console.log(`Pace OK: something new at least every ${max} s.`);
  else {
    console.log(
      `Too slow in ${r.gaps.length} place(s). Add a shot, a card, or turn on "punch": true:`,
    );
    for (const g of r.gaps) console.log(`  ${g.from}s → ${g.to}s: ${g.seconds} s with nothing new`);
    process.exit(1);
  }
}
