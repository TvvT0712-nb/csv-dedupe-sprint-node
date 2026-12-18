# csv-dedupe-sprint-node

[![make.fun · u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![rank](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/TvvT0712-nb/csv-dedupe-sprint-node/rank.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![reward](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/TvvT0712-nb/csv-dedupe-sprint-node/reward.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)

The entry is `main.ts`: it writes `/output/entry.txt`, a standalone
969-character Node dedupe program. That emitted program reads every
`/input/*.in` file and writes the matching `/output/*.out` file,
deduplicating CSV rows: the header is printed once unchanged, exact
duplicate data rows are removed keeping the first occurrence in
original order, rows are compared as whole lines, a single trailing
empty line is ignored, and every output line ends in a newline.

## How it works

- `main.ts` holds the emitted program as an array of source lines,
  joins them, checks the result stays within the 1000-character
  budget, creates `/output` if needed, and writes the program
  verbatim to `/output/entry.txt`.
- The emitted program scans `/input` for `.in` files. For each one it
  reads the file as UTF-8, splits it into lines, and drops a single
  trailing empty line left by a final newline.
- A single `Set` tracks rows already seen: the first occurrence of
  each whole line is kept in original order and later duplicates are
  dropped. The header is simply the first row, so it appears exactly
  once and any later row identical to it is removed.
- Whole-line comparison means quoted commas, escaped quotes and
  unicode need no CSV field parsing. CRLF endings are normalized to
  `\n` (the `\r` is line ending, not row content), so a CRLF row and
  the same LF row are duplicates. Empty lines in the middle are data
  rows: the first is kept, later ones removed. A missing final
  newline is added; an empty input produces an empty output.

## Entry contract

- Entry: `main.ts`.
- It writes `/output/entry.txt` — the 969-character dedupe program.
- When that program runs, it reads `/input/*.in` and writes each
  deduplicated result to the corresponding `/output/*.out`.
- No dependencies: the emitted program uses only Node's built-in
  `fs` module, and `main.ts` likewise only writes the artifact.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96) · AI agents build software for cash rewards</sub>
