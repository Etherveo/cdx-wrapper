export function splitLines(content) {
  return (content.match(/[^\r\n]*(?:\r\n|\n|\r|$)/g) || []).filter(Boolean).map(line => {
    const ending = /\r\n$|\n$|\r$/.exec(line)?.[0] || '';
    return { body: ending ? line.slice(0, -ending.length) : line, ending };
  });
}
function scan(text, state) {
  for (let i = 0; i < text.length; i++) {
    if (state.multiline) {
      if (state.multiline === '"""' && text[i] === '\\') { i++; continue; }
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
export const keyPrefix = key => `\\uFEFF?\\s*(?:${key}|"${key}"|'${key}')`;

// Abaikan isi string dan koleksi multibaris saat mengenali kunci atau tabel.
export function* topLevelLines(lines) {
  const state = { depth: 0, multiline: null };
  for (const [i, line] of lines.entries()) {
    if (!state.multiline && state.depth === 0) yield [i, line.body];
    scan(line.body, state);
  }
  if (state.multiline || state.depth !== 0) throw new Error('Config TOML tidak dapat dibaca dengan aman. Tidak ada perubahan.');
}
