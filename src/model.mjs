import fs from 'node:fs/promises';
import { exists, assertNoSymlink, atomicWrite } from './files.mjs';

export const MODELS = { astra: 'gpt-6.3-astra', sol: 'gpt-6.2-sol', sol61: 'gpt-6.1-sol' };
export function checkModel(value) {
  if (!Object.hasOwn(MODELS, value)) throw new Error('--model harus astra, sol, atau sol61.');
  return value;
}
function splitLines(content) {
  return (content.match(/[^\r\n]*(?:\r\n|\n|\r|$)/g) || []).filter(Boolean).map(line => {
    const ending = /\r\n$|\n$|\r$/.exec(line)?.[0] || '';
    return { body: ending ? line.slice(0, -ending.length) : line, ending };
  });
}
function scan(text, state) {
  for (let i = 0; i < text.length; i++) {
    if (state.multiline) {
      if (text.startsWith(state.multiline, i)) { i += 2; state.multiline = null; }
      continue;
    }
    if (text[i] === '#') return;
    const triple = text.slice(i, i + 3);
    if (triple === '"""' || triple === "'''") { state.multiline = triple; i += 2; continue; }
    if (text[i] === '"' || text[i] === "'") {
      const quote = text[i++];
      while (i < text.length && text[i] !== quote) { if (quote === '"' && text[i] === '\\') i++; i++; }
      continue;
    }
    if ('[{'.includes(text[i])) state.depth++;
    if (']}'.includes(text[i])) state.depth--;
  }
}
const keyPrefix = key => `\\uFEFF?\\s*(?:${key}|"${key}"|'${key}')`;
export function renderModel(content, model) {
  const lines = splitLines(content);
  const found = { model: [], review_model: [] };
  const state = { depth: 0, multiline: null };
  let table = lines.length;
  for (let i = 0; i < lines.length; i++) {
    if (!state.multiline && state.depth === 0) {
      if (/^\uFEFF?\s*\[/.test(lines[i].body)) { table = i; break; }
      for (const key of Object.keys(found))
        if (new RegExp(`^${keyPrefix(key)}\\s*=`).test(lines[i].body)) found[key].push(i);
    }
    scan(lines[i].body, state);
  }
  if (state.multiline || state.depth !== 0) throw new Error('Config TOML tidak dapat dibaca dengan aman; tidak ada perubahan.');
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
