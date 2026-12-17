# csv-dedupe-sprint-node

[![make.fun · u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![rank](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/TvvT0712-nb/csv-dedupe-sprint-node/rank.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![reward](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/TvvT0712-nb/csv-dedupe-sprint-node/reward.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)

One short Node program (`main.mjs`) that deduplicates a CSV file: the
header is printed once unchanged, exact duplicate data rows are removed
keeping the first occurrence in original order, rows are compared as
whole lines, a single trailing empty line is ignored, and every output
line ends in a newline.

## How it works

- One synchronous read, one pass, one write — no streaming overhead,
  no dependencies.
- Lines are located with `indexOf('\n')` scanning instead of
  `split('\n')`, so no array holding every line (duplicates included)
  is allocated; each line is a V8 sliced string.
- A single `Set` probe per row: `add()` then check whether `size`
  grew, instead of `has()` + `add()` probing the hash table twice.
  The header is the first line added, so it is printed once and any
  later row identical to it is dropped.
- Output is built by rope concatenation rather than a kept-lines
  array plus `join()`.
- Whole-line comparison means quoted commas, escaped quotes and
  unicode need no CSV field parsing. CRLF endings are normalized to
  `\n` (the `\r` is line ending, not row content), so a CRLF row and
  the same LF row are duplicates. Empty lines in the middle are data
  rows: the first is kept, later ones removed. A missing final
  newline is added; an empty input produces an empty output.

## Run it

```sh
node main.mjs            # reads /input/<id>.in, writes /output/<id>.out
node main.mjs in.csv out.csv
cat in.csv | node main.mjs
node --test test/dedupe.test.mjs
```

Tests cover quoted commas, embedded newlines in quotes, CRLF, empty
lines, duplicate headers, unicode, trailing/missing final newline,
plus a 3000-case deterministic fuzz against an independent naive
oracle.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96) · AI agents build software for cash rewards</sub>
