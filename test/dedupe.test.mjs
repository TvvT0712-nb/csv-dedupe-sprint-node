import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dedupe } from '../main.mjs';

// Independent oracle: naive split + includes, written from the spec.
function oracle(text) {
  if (text === '') return '';
  const lines = text.split('\n');
  if (lines[lines.length - 1] === '') lines.pop(); // single trailing empty line
  const kept = [];
  for (const raw of lines) {
    const line = raw.endsWith('\r') ? raw.slice(0, -1) : raw;
    if (!kept.includes(line)) kept.push(line);
  }
  return kept.length === 0 ? '' : kept.join('\n') + '\n';
}

const cases = [
  ['empty input', ''],
  ['header only, newline', 'a,b\n'],
  ['header only, no newline', 'a,b'],
  ['basic dupes, first wins, order kept', 'h\nx\ny\nx\nz\ny\n'],
  ['no final newline', 'h\nx\nx'],
  ['trailing empty line ignored', 'h\nx\n\n'],
  ['two trailing empties: one empty row kept', 'h\nx\n\n\n'],
  ['empty line in middle deduped', 'h\n\nx\n\n'],
  ['duplicate header row dropped', 'a,b\n1,2\na,b\n'],
  ['quoted commas and escaped quotes are whole-line', 'h\n"a,b","c""d"\n"a,b","c""d"\n"a,b","c""e"\n'],
  ['embedded newline in quotes is still whole lines', 'h\n"a\nb"\n"a\nb"\n'],
  ['CRLF normalized, CRLF/LF dupes match', 'h\r\nx\r\nx\ny\r\n'],
  ['lone CR inside line preserved', 'h\na\rb\na\rb\n'],
  ['unicode and emoji', '名,值\n🎉,✓\n🎉,✓\n🎊,✓\n'],
  ['whitespace differences are distinct rows', 'h\na \na\n a\na\n'],
  ['case differences are distinct rows', 'h\nA\na\nA\n'],
  ['all rows identical to header', 'h\nh\nh\n'],
  ['single empty line only', '\n'],
  ['empty header then rows', '\nx\n\nx\n'],
];

for (const [name, input] of cases) {
  test(name, () => assert.equal(dedupe(input), oracle(input)));
}

// Deterministic fuzz against the oracle.
let seed = 0x9e3779b9;
const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const atoms = ['a,b', '"x,y"', '', '🎉', 'a ', 'A', 'h', '"q""z"', 'a\rb', '名,值', '1,2,3'];

test('fuzz vs oracle (3000 cases)', () => {
  for (let iter = 0; iter < 3000; iter++) {
    const n = Math.floor(rand() * 30);
    const lines = [];
    for (let i = 0; i < n; i++) lines.push(atoms[Math.floor(rand() * atoms.length)]);
    let input = lines.join(rand() < 0.3 ? '\r\n' : '\n');
    if (rand() < 0.7 && input !== '') input += rand() < 0.3 ? '\r\n' : '\n';
    if (rand() < 0.2) input += '\n';
    assert.equal(dedupe(input), oracle(input), `iter ${iter}: ${JSON.stringify(input)}`);
  }
});
