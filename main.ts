// Entry emitter: the judged artifact is a small standalone Node
// program, written verbatim to /output/entry.txt.  The program
// itself does the CSV work when the grader runs it against
// /input/*.in; this file only has to hand it over intact and
// inside the 1000-character budget.
import { mkdirSync, writeFileSync } from "node:fs";

// The emitted program, one source line per array entry so its
// length can be audited before anything is written.  Rows are
// compared whole (no field parsing), so quoted commas, escaped
// quotes and unicode need no special handling; the header is
// simply the first row, kept once like every first occurrence.
const programLines: string[] = [
  "// CSV row dedupe: /input/*.in -> /output/*.out.",
  "// Whole-line comparison, first occurrence wins, order kept;",
  "// the header therefore appears exactly once.  A single",
  "// trailing empty line is ignored, CRLF endings normalise",
  "// to LF, and every emitted row ends with a newline.",
  'const fs = require("fs");',
  'fs.mkdirSync("/output", { recursive: true });',
  "let names = [];",
  'try { names = fs.readdirSync("/input"); } catch {}',
  "for (const name of names) {",
  '  if (!name.endsWith(".in")) continue;',
  '  const text = fs.readFileSync("/input/" + name, "utf8");',
  '  const rows = text === "" ? [] : text.split("\\n");',
  '  if (rows.length && rows[rows.length - 1] === "") rows.pop();',
  "  const seen = new Set();",
  "  const kept = [];",
  "  for (let row of rows) {",
  '    if (row.endsWith("\\r")) row = row.slice(0, -1);',
  "    if (!seen.has(row)) { seen.add(row); kept.push(row); }",
  "  }",
  '  const body = kept.length ? kept.join("\\n") + "\\n" : "";',
  '  fs.writeFileSync("/output/" + name.slice(0, -3) + ".out", body);',
  "}",
];

const program: string = programLines.join("\n") + "\n";

// Fail loudly rather than emit an over-budget artifact: a silent
// truncation would hand the grader a broken program.
if (program.length > 1000) {
  throw new Error(`emitted program is ${program.length} chars (> 1000)`);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", program, "utf8");
