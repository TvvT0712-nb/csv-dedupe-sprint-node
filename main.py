"""Write the judged Node program (main.mjs text) to /output/entry.txt."""

import os

ENTRY = r'''// main.mjs — one read, one pass, one write. Whole-line compare
// (no CSV parsing); latin1 = byte-for-byte, no UTF-8 decode;
// indexOf scan, no split() array.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const id = (process.argv[2] ??
  readdirSync('/input').find(f => f.endsWith('.in')).slice(0, -3)).replace(/\.in$/, '');
const s = readFileSync(`/input/${id}.in`, 'latin1');
const out = [], seen = new Set();
let p = 0, header = true;
while (p < s.length) {
  let e = s.indexOf('\n', p);
  if (e < 0) e = s.length;
  const row = s.slice(p, s[e - 1] === '\r' ? e - 1 : e); // strip CR
  if (header) { out.push(row); header = false; } // header once
  else {
    const n = seen.size; // one probe: add()+size
    seen.add(row);
    if (seen.size !== n) out.push(row); // first occurrence, original order
  }
  p = e + 1;
}
// Trailing empty line ignored; output lines all end in \n.
writeFileSync(`/output/${id}.out`, out.length ? out.join('\n') + '\n' : '', 'latin1');
'''


def main() -> None:
    os.makedirs("/output", exist_ok=True)
    with open("/output/entry.txt", "w", encoding="utf-8") as fh:
        fh.write(ENTRY)


if __name__ == "__main__":
    main()
