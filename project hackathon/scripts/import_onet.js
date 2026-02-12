/* eslint-disable no-console */
const fs = require('node:fs');
const path = require('node:path');

const inputPath = process.argv[2] || path.join(process.cwd(), 'data', 'onet_subset.csv');
const outPath = path.join(process.cwd(), 'data', 'onet_subset.json');

if (!fs.existsSync(inputPath)) {
  console.error('Input missing. Add CSV at data/onet_subset.csv');
  process.exit(1);
}

const text = fs.readFileSync(inputPath, 'utf8').trim();
const [header, ...rows] = text.split('\n');
const headers = header.split(',').map((s) => s.trim());

const out = rows.map((line) => {
  const cols = line.split(',').map((x) => x.trim());
  const obj = Object.fromEntries(headers.map((h, i) => [h, cols[i] || '']));
  return {
    onet_code: obj.onet_code,
    title: obj.title,
    tasks: obj.tasks ? obj.tasks.split('|') : [],
    skills: obj.skills ? obj.skills.split('|') : [],
    abilities: obj.abilities ? obj.abilities.split('|') : [],
    source_version: obj.source_version || 'onet_subset_v1',
  };
});

fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
console.log(`Wrote ${out.length} rows to ${outPath}`);
