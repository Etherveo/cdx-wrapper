import fs from 'node:fs/promises';
import { exists, assertNoSymlink, atomicWrite } from './files.mjs';
import { splitLines, topLevelLines, keyPrefix } from './toml.mjs';

export const MODELS = { astra: 'gpt-6.3-astra', sol: 'gpt-6.2-sol', sol61: 'gpt-6.1-sol' };
export const EFFORTS = ['minimal', 'low', 'medium', 'high', 'xhigh', 'max', 'ultra'];
export function checkModel(value) {
  if (!Object.hasOwn(MODELS, value)) throw new Error('--model harus astra, sol, atau sol61.');
  return value;
}
export function renderModel(content, model) {
  const lines = splitLines(content);
  const found = { model: [], review_model: [] };
  let table = lines.length;
  for (const [i, body] of topLevelLines(lines)) {
    if (/^\s*\[/.test(body)) { table = i; break; }
    for (const key of Object.keys(found))
      if (new RegExp(`^${keyPrefix(key)}\\s*=`).test(body)) found[key].push(i);
  }
  for (const [key, indexes] of Object.entries(found)) {
    if (indexes.length > 1) throw new Error(`Config memiliki ${key} duplikat; tidak ada perubahan.`);
    if (!indexes.length) continue;
    const line = lines[indexes[0]];
    const match = new RegExp(`^(${keyPrefix(key)}\\s*=\\s*)("(?:[^"\\\\]|\\\\.)*"|'[^']*')(\\s*(?:#.*)?)$`).exec(line.body);
    if (!match) throw new Error(`Baris ${key} di config tidak valid; tidak ada perubahan.`);
    line.body = `${match[1]}"${model}"${match[3]}`;
  }
  const missing = Object.keys(found).filter(key => !found[key].length);
  if (missing.length) {
    const ending = lines.find(line => line.ending)?.ending || '\n';
    if (table === lines.length && lines.length && !lines.at(-1).ending) lines.at(-1).ending = ending;
    lines.splice(table, 0, ...missing.map(key => ({ body: `${key} = "${model}"`, ending })));
  }
  return lines.map(line => line.body + line.ending).join('');
}
export async function setModel(p, alias) {
  const model = MODELS[checkModel(alias)];
  if (!await exists(p.config)) throw new Error('Config belum ada. Jalankan cdx setup terlebih dahulu.');
  await assertNoSymlink(p.config);
  const stat = await fs.lstat(p.config);
  if (!stat.isFile()) throw new Error('Config bukan file biasa; tidak ada perubahan.');
  const content = renderModel(await fs.readFile(p.config, 'utf8'), model);
  await atomicWrite(p.config, content, { mode: stat.mode & 0o777 });
  return model;
}
