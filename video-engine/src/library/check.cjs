const assert = require('node:assert/strict');
const esbuild = require('esbuild');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const result = esbuild.buildSync({
  stdin: {
    contents: `export * from './assets';
    export * from './plan';
    export * from './groups';`,
    resolveDir: __dirname,
  },
  bundle: true,
  write: false,
  platform: 'node',
  packages: 'external',
});
const mod = { exports: {} };
new Function('module', 'exports', 'require', result.outputFiles[0].text)(mod, mod.exports, require);
const { Artwork, names, groups, models, exportPlan, frameTime } = mod.exports;
const lines = require('./arabic.json');
assert.deepEqual(Object.keys(lines), names, 'Voice lines must match the preview order');
assert.ok(names.length >= 50);
assert.deepEqual(Object.values(groups).flat().sort(), [...names].sort());
assert.deepEqual(
  require('./models.json').data.scenes.map((s) => s.animation),
  [...models],
);
for (const name of names) {
  assert.match(lines[name], /[ء-ي]/);
  const stages = [0, 0.19, 0.44, 0.68, 0.89, 1].map((t) => {
    const svg = renderToStaticMarkup(React.createElement(Artwork, { name, t }));
    assert.doesNotMatch(svg, /NaN|Infinity|undefined/);
    return svg;
  });
  assert.ok(new Set(stages).size >= 3, name + ' needs at least three distinct poses');
}
assert.equal(frameTime(2.035), 2.04);
const shots = [{ animation: 'lungs', renderer: 'blender', from: 0, to: 4 }];
assert.equal(exportPlan(shots, 'voice.wav', 3.985).data.audio, 'voice.wav');
assert.ok(exportPlan(shots, 'voice.wav', 8).storyboard);
assert.ok(exportPlan([{ custom: 'new topic', from: 0, to: 6 }], '', 0).storyboard);
assert.equal(exportPlan(shots, '', 0).data.duration, 4);
const { paceReport } = require('./pace.cjs');
const slow = { duration: 20, overlays: [], scenes: [{ animation: 'heart', from: 0, to: 12 }, { animation: 'lungs', from: 12, to: 20 }] };
assert.equal(paceReport(slow).ok, false, 'a 12 s opening shot must be flagged');
assert.equal(paceReport({ ...slow, punch: true }).ok, true, 'punch-ins fix a long opening shot');
assert.equal(paceReport(require('./example.json')).ok, true);
const bank = require('./shotbank.cjs');
assert.ok(bank.categories.includes('body'));
assert.equal(bank.search([{ what: 'نبض القلب', tags: ['heart'], prompt: 'slow dolly', category: 'body' }], ['القلب']).length, 1);
console.log(
  names.length + ' animated scenes, ' + Object.keys(groups).length + ' categories, 5 Blender entries, timeline export and pace check passed.',
);
