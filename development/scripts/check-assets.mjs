/** 检查场景对象索引、资源 UUID、组件脚本、事件处理器和原生动画轨道。 */
import { readdirSync, readFileSync } from 'node:fs';
import { resolve, relative } from 'node:path';
const root = resolve('apps/client/assets');
function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(resolve(dir, e.name)) : [resolve(dir, e.name)],
  );
}
const all = files(root),
  read = (p) => JSON.parse(readFileSync(p, 'utf8')),
  known = new Set(),
  scripts = new Map(),
  issues = [];
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function expand(id) {
  if (id.length !== 22 && id.length !== 23) return id;
  const n = id.length === 23 ? 5 : 2;
  let hex = id.slice(0, n);
  for (let i = n; i < id.length; i += 2) {
    const v = (alphabet.indexOf(id[i]) << 6) | alphabet.indexOf(id[i + 1]);
    hex += v.toString(16).padStart(3, '0');
  }
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join('-');
}
for (const p of all.filter((p) => p.endsWith('.meta'))) {
  const m = read(p);
  known.add(m.uuid);
  for (const sub of Object.values(m.subMetas || {})) known.add(sub.uuid);
  if (m.importer === 'typescript') scripts.set(m.uuid, p.slice(0, -5));
}
let graphs = 0,
  clips = 0;
for (const p of all.filter((p) => /\.(scene|prefab|anim)$/.test(p))) {
  const graph = read(p);
  if (!Array.isArray(graph)) {
    issues.push(`${relative(root, p)}: graph must be an array`);
    continue;
  }
  graphs++;
  if (p.endsWith('.anim')) clips++;
  function visit(v) {
    if (!v || typeof v !== 'object') return;
    if ('__id__' in v && (!Number.isInteger(v.__id__) || v.__id__ < 0 || v.__id__ >= graph.length))
      issues.push(`${relative(root, p)}: invalid object index ${v.__id__}`);
    if (v.__uuid__ && !known.has(v.__uuid__))
      issues.push(`${relative(root, p)}: missing resource ${v.__uuid__}`);
    if (v.__type__ && !v.__type__.includes('.')) {
      const id = expand(v.__type__);
      if (!scripts.has(id))
        issues.push(`${relative(root, p)}: missing component script ${v.__type__}`);
    }
    for (const item of Object.values(v)) visit(item);
  }
  visit(graph);
  if (p.endsWith('.anim') && (!Array.isArray(graph[0]._tracks) || 'curveData' in graph[0]))
    issues.push(`${relative(root, p)}: missing Cocos 3 native tracks`);
}
const names = new Map();
for (const p of all.filter((p) => p.endsWith('.ts'))) {
  const s = readFileSync(p, 'utf8');
  for (const m of s.matchAll(/@ccclass\(['"]([^'"]+)['"]\)/g)) {
    if (names.has(m[1])) issues.push(`duplicate class ${m[1]}`);
    names.set(m[1], p);
  }
  for (const legacy of [
    'cc.loader',
    'cc.audioEngine',
    'getCollisionManager',
    'window.api',
    'requestOAuth',
    'crypto-js',
  ])
    if (s.includes(legacy)) issues.push(`${relative(root, p)}: obsolete runtime API ${legacy}`);
}
if (issues.length) {
  console.error([...new Set(issues)].join('\n'));
  process.exitCode = 1;
} else
  console.log(
    `Validated ${graphs} asset graphs, ${clips} native animation clips, ${scripts.size} scripts and ${known.size} asset identities.`,
  );
