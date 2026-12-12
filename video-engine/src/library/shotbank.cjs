// Shot bank: reuse good clips (Flow, 3D, free footage) across episodes instead of paying for new ones.
// Files live in public/shotbank/<category>/ and are listed in public/shotbank/shotbank.json.
//
//   node src/library/shotbank.cjs add <clip.mp4> <category> "<what it shows>" [--model veo-3.1-lite] [--source "<link>"] [--rights "<licence>"] [--episode 26] [--tags "قلب,نبض"]
//   node src/library/shotbank.cjs find <words…>       search by words in the description, tags or prompt
//   node src/library/shotbank.cjs used <file> <episode>   note that an episode used a clip
//   node src/library/shotbank.cjs list [category]
const fs = require('node:fs');
const path = require('node:path');

const categories = [
  'body',
  'space',
  'sea',
  'earth',
  'weather',
  'plants',
  'animals',
  'history',
  'people',
];
const root = path.resolve(__dirname, '../../public/shotbank');
const index = path.join(root, 'shotbank.json');
const load = () => (fs.existsSync(index) ? JSON.parse(fs.readFileSync(index, 'utf8')) : []);
const save = (list) => {
  fs.mkdirSync(root, { recursive: true });
  fs.writeFileSync(index, JSON.stringify(list, null, 1) + '\n');
};

function search(list, words) {
  const ws = words.map((w) => w.toLowerCase());
  return list
    .map((e) => {
      const hay = [e.what, e.prompt, (e.tags ?? []).join(' '), e.category].join(' ').toLowerCase();
      return { e, score: ws.filter((w) => hay.includes(w)).length };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.e);
}

function add(file, category, what, opt = {}) {
  if (!categories.includes(category))
    throw new Error('Category must be one of: ' + categories.join(', '));
  if (!fs.existsSync(file)) throw new Error('No such file: ' + file);
  const list = load();
  const dir = path.join(root, category);
  fs.mkdirSync(dir, { recursive: true });
  let name = path.basename(file).replace(/[^\w.\-]+/g, '_');
  while (fs.existsSync(path.join(dir, name))) name = name.replace(/(\.\w+)$/, '_2$1');
  fs.copyFileSync(file, path.join(dir, name));
  const entry = {
    file: 'shotbank/' + category + '/' + name,
    category,
    what,
    tags: opt.tags ? opt.tags.split(',').map((s) => s.trim()) : [],
    prompt: opt.prompt ?? '',
    model: opt.model ?? '',
    source: opt.source ?? '',
    rights: opt.rights ?? '',
    date: new Date().toISOString().slice(0, 10),
    used_in: opt.episode ? [String(opt.episode)] : [],
  };
  list.push(entry);
  save(list);
  return entry;
}

module.exports = { add, search, load, categories };

if (require.main === module) {
  const [cmd, ...rest] = process.argv.slice(2);
  const flags = {};
  const args = [];
  for (let i = 0; i < rest.length; i++) {
    if (rest[i].startsWith('--')) flags[rest[i].slice(2)] = rest[++i];
    else args.push(rest[i]);
  }
  const show = (e) =>
    console.log(
      `${e.file}  [${e.category}]  ${e.what}${e.used_in.length ? '  (used in ' + e.used_in.join(', ') + ')' : ''}`,
    );
  if (cmd === 'add') show(add(args[0], args[1], args[2] ?? '', flags));
  else if (cmd === 'find') {
    const r = search(load(), args);
    r.length ? r.forEach(show) : console.log('Nothing in the shot bank yet for: ' + args.join(' '));
  } else if (cmd === 'used') {
    const list = load();
    const e = list.find((x) => x.file === args[0] || x.file.endsWith('/' + args[0]));
    if (!e) throw new Error('Not in the shot bank: ' + args[0]);
    if (!e.used_in.includes(String(args[1]))) e.used_in.push(String(args[1]));
    save(list);
    show(e);
  } else if (cmd === 'list')
    load()
      .filter((e) => !args[0] || e.category === args[0])
      .forEach(show);
  else console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(0, 8).join('\n'));
}
