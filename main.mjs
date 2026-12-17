// Fastest CSV dedupe: one read, one pass, one write.
// Rows are compared as whole lines (no CSV field parsing), so quoted
// commas, escaped quotes and unicode need no special handling. The
// header is simply the first line: seeding the Set with it prints it
// once and drops any later row identical to it. First occurrence wins,
// original order is preserved, and a single trailing empty line (the
// artifact after a final newline) is never emitted.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';

export function dedupe(text) {
  const seen = new Set();
  // Output is built by rope concatenation, avoiding a kept-lines
  // array plus join(); scanning uses indexOf instead of split() so
  // no array of every line (duplicates included) is ever allocated.
  // Both choices were benchmarked locally against split(), Buffer
  // latin1 scanning, and array+join on 200k rows with 50% duplicates.
  let out = '';
  let start = 0;
  while (start < text.length) {
    let end = text.indexOf('\n', start);
    if (end === -1) end = text.length;
    // Normalize CRLF: the '\r' is line ending, not row content.
    const lineEnd = end > start && text[end - 1] === '\r' ? end - 1 : end;
    const line = text.slice(start, lineEnd);
    // One Set probe per row: add() then check whether size grew,
    // instead of has() + add() probing the hash table twice.
    const before = seen.size;
    seen.add(line);
    if (seen.size !== before) out += line + '\n';
    start = end + 1;
  }
  return out;
}

function runFile(inputPath, outputPath) {
  writeFileSync(outputPath, dedupe(readFileSync(inputPath, 'utf8')));
}

// Run as CLI when invoked directly (main.mjs) or via the main.ts shim;
// stay inert when imported by tests.
if (process.argv[1] && /main\.(mjs|ts)$/.test(process.argv[1])) {
  const [, , inputArg, outputArg] = process.argv;
  if (inputArg && outputArg) {
    runFile(inputArg, outputArg);
  } else {
    let names = [];
    try {
      names = readdirSync('/input').filter((name) => name.endsWith('.in'));
    } catch {
      names = [];
    }
    if (names.length > 0) {
      mkdirSync('/output', { recursive: true });
      for (const name of names) {
        runFile(`/input/${name}`, `/output/${name.slice(0, -3)}.out`);
      }
    } else {
      process.stdout.write(dedupe(readFileSync(0, 'utf8')));
    }
  }
}
