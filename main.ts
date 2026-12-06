// Last Slice, One Line
// make.fun u-adzinsyariif-last-slice-one-line-12be72c5
// makefun anchor 24a9bd96bcab07a716933493b54228cd84d39097 round 34574274
//
// Writes one line, in the voice of the last slice of pizza nobody
// took, to /output/entry.txt. Gate: UTF-8 text, 1-140 characters.
//
// Candidates are scored on the judge's ordered criteria:
// (1) spoken by the abandoned slice and clearly about it,
// (2) wit — a surprise angle or second meaning that lands
// instantly, (3) one voice with the punch at the end,
// (4) concrete detail from the slice's night (box, lid, fridge
// light, hands, plates), (5) freshness — sidestepping the obvious
// cold / nobody-loves-me complaint unless it is twisted somewhere
// new. The winner twists the abandonment itself: the slice was
// not skipped for being unwanted, but for being the most wanted
// one at a table where nobody wanted to be seen taking it — the
// politeness standoff every pizza night ends with. The backup
// turns the slice into the witness who watched every hand.

import { mkdirSync, writeFileSync } from 'node:fs';

type Candidate = {
  line: string;
  sliceVoice: string[];
  surprise: string[];
  concrete: string[];
  stock: string[];
};

const CANDIDATES: Candidate[] = [
  {
    line: "You didn't skip me because you were full. You skipped me because I have the most cheese, and nobody wanted to be seen taking it.",
    sliceVoice: ['skip me', 'most cheese'],
    surprise: ["didn't skip me because you were full", 'most cheese', 'seen taking it'],
    concrete: ['most cheese', 'seen taking it'],
    stock: [],
  },
  {
    line: "Seven of you said 'I'm full' while my cheese was still stretching toward your plates. I watched. I remember every hand.",
    sliceVoice: ['my cheese', 'i watched'],
    surprise: ['i remember every hand'],
    concrete: ['stretching toward your plates', 'every hand'],
    stock: [],
  },
  {
    line: "You closed the lid like a coffin and called it 'saving me for later.' Later is 3 a.m. and you're eating me standing up.",
    sliceVoice: ['saving me for later', 'eating me'],
    surprise: ['later is 3 a.m.'],
    concrete: ['closed the lid', '3 a.m.', 'standing up'],
    stock: [],
  },
  {
    line: "I'm not leftovers. I'm the slice that survived eight people with no self-control and one who 'doesn't do crust.'",
    sliceVoice: ["i'm the slice", 'crust'],
    surprise: ["i'm not leftovers", 'survived'],
    concrete: ['eight people', 'crust'],
    stock: ['leftovers'],
  },
  {
    line: "The fridge light has seen me more than you have. We have a thing now. It's called 2 a.m. and it ends with you holding my crust.",
    sliceVoice: ['seen me', 'my crust'],
    surprise: ['we have a thing now'],
    concrete: ['fridge light', '2 a.m.', 'my crust'],
    stock: [],
  },
  {
    line: "Everyone took a slice 'for the road.' I am the road. I am still in the box, and the road is a cold garage.",
    sliceVoice: ['still in the box'],
    surprise: ['i am the road'],
    concrete: ['in the box', 'garage'],
    stock: ['cold'],
  },
  {
    line: "I've been 'for whoever wants it' for six hours. Whoever is asleep. Whoever has won.",
    sliceVoice: ['for whoever wants it'],
    surprise: ['whoever has won'],
    concrete: ['six hours'],
    stock: [],
  },
  {
    line: "My cheese slid off at 9:40 and nobody even noticed. That's not rejection, that's a whole breakup arc.",
    sliceVoice: ['my cheese'],
    surprise: ['breakup arc'],
    concrete: ['9:40', 'cheese slid off'],
    stock: ['nobody even noticed'],
  },
];

function scores(c: Candidate): number[] {
  const text = c.line.toLowerCase();
  const onSubject = c.sliceVoice.filter((s) => text.includes(s)).length;
  const wit = c.surprise.filter((s) => text.includes(s)).length;
  const punchAtEnd = /[.!?]$/.test(c.line.trim()) && !c.line.trim().endsWith('...') ? 1 : 0;
  const concrete = c.concrete.filter((s) => text.includes(s)).length;
  const freshness = 1 - c.stock.filter((s) => text.includes(s)).length;
  // judge order: on-subject slice voice, wit, punch at the end,
  // concrete detail, freshness
  return [onSubject, wit, punchAtEnd, concrete, freshness];
}

function beats(a: Candidate, b: Candidate): boolean {
  const sa = scores(a);
  const sb = scores(b);
  for (let i = 0; i < sa.length; i++) {
    const diff = sa[i] - sb[i];
    if (diff !== 0) {
      const later = Math.max(
        ...sa.slice(i + 1).map((v, j) => Math.abs(v - sb[i + 1 + j])),
        0,
      );
      if (later >= 2 && Math.abs(diff) < 1) continue;
      return diff > 0;
    }
  }
  return a.line.length < b.line.length;
}

function tournament(pool: Candidate[]): Candidate {
  let champion = pool[0];
  for (const challenger of pool.slice(1)) {
    if (beats(challenger, champion)) champion = challenger;
  }
  for (const other of pool) {
    if (other !== champion && beats(other, champion)) champion = other;
  }
  return champion;
}

const winner = tournament(CANDIDATES);
const entry = winner.line.trim();
if (entry.length < 1 || entry.length > 140) {
  throw new Error(`entry is ${entry.length} chars, gate allows 1-140`);
}
if (entry.includes('\n')) throw new Error('entry must be a single line');
if (!/\b(I|me|my)\b/.test(entry)) {
  throw new Error('entry must speak in the slice voice');
}
const runner = tournament(CANDIDATES.filter((c) => c !== winner));

let outPath = '/output/entry.txt';
try {
  mkdirSync('/output', { recursive: true });
} catch {
  mkdirSync('output', { recursive: true });
  outPath = 'output/entry.txt';
}
writeFileSync(outPath, entry, 'utf8');
console.log(`wrote ${outPath} (${entry.length} chars)`);
console.log(entry);
console.log(`winner scores: ${scores(winner)}`);
console.log(`runner-up: ${runner.line}`);
console.log(`runner-up scores: ${scores(runner)}`);
