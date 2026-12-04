// wrong-fix-apology — The Apology After the Wrong Fix (make.fun, akun 1)
// Draft notes: three candidates were weighed against the judge brief.
// An alibi-shaped line needed a second read; a watching-bug line was
// charming but softer on confidence. The chosen line puts the joke on
// the agent's own certainty ("100% sure", "beautifully") and lands a
// specific undercut: the wrong bug now fails with full documentation.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Sorry — I was 100% sure, so I patched the wrong bug beautifully; it now fails with full documentation.";

const MAX_CHARS = 200; // sealed gate: 1..200 characters, single line

function graphemeCount(text: string): number {
  const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
  let count = 0;
  for (const _segment of segmenter.segment(text)) count += 1;
  return count;
}

function wordCount(text: string): number {
  const trimmed = text.trim();
  if (trimmed === "") return 0;
  return trimmed.split(/\s+/).length;
}

function validate(text: string): string[] {
  const errors: string[] = [];
  if (text.trim() === "") errors.push("empty or whitespace only");
  if (text !== text.trim()) errors.push("leading or trailing whitespace");
  if (/[\r\n]/.test(text)) errors.push("must be a single line");
  if (/\t/.test(text)) errors.push("tab character not allowed");
  if (/ {2,}/.test(text)) errors.push("double space");
  const chars = graphemeCount(text);
  if (chars < 1 || chars > MAX_CHARS) {
    errors.push(`grapheme count ${chars} outside 1..${MAX_CHARS}`);
  }
  if (!/[.!?]$/.test(text)) errors.push("must end with . ! or ?");
  return errors;
}

function selfTest(): void {
  const valid = validate(ENTRY);
  if (valid.length > 0) throw new Error(`entry failed gate: ${valid.join("; ")}`);
  const rejects: string[] = [
    "",
    "   ",
    "two\nlines here.",
    "no terminal punctuation",
    "double  space here.",
    "x".repeat(MAX_CHARS + 1),
  ];
  for (const bad of rejects) {
    if (validate(bad).length === 0) {
      throw new Error(`selfTest: should reject ${JSON.stringify(bad.slice(0, 40))}`);
    }
  }
  const sample = "Sorry, I fixed its neighbour with great confidence.";
  if (validate(sample).length > 0) {
    throw new Error("selfTest: valid sample was rejected");
  }
  // Subject guard (revision after first local test): the brief's first
  // criterion is an apology that owns confidently fixing the wrong bug,
  // so the entry must apologise, name the wrong bug, and show the
  // certainty the joke lands on.
  if (!/sorry/i.test(ENTRY)) throw new Error("selfTest: entry must apologise");
  if (!/wrong bug/i.test(ENTRY)) throw new Error("selfTest: entry must name the wrong bug");
  if (!/(sure|certain|confiden)/i.test(ENTRY)) {
    throw new Error("selfTest: entry must show the agent's certainty");
  }
  if (validate("tab\tseparated words here.").length === 0) {
    throw new Error("selfTest: should reject tab-separated text");
  }
}

selfTest();

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");

const readBack = readFileSync(outPath);
if (!readBack.equals(Buffer.from(ENTRY, "utf8"))) {
  throw new Error("read-back verification failed: bytes differ");
}

console.log(ENTRY);
console.log(
  `chars=${graphemeCount(ENTRY)} words=${wordCount(ENTRY)} bytes=${readBack.length} gate=ok`,
);
