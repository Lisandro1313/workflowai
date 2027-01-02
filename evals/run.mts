// Scores whatever provider the environment selects: the rules by default, or a real model.
// Use "npm run eval -- held-out" for the notes that were never used to adjust anything.
import { readFileSync } from 'node:fs';
import { getProvider } from '../src/lib/ai/provider';
import { evaluate, percent, type Count, type EvalSet } from './score';

const file = process.argv[2] === 'held-out' ? './held-out.json' : './meeting-notes.json';
const set: EvalSet = JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
const provider = getProvider();
const start = performance.now();
const report = await evaluate(provider, set);
const perCase = (performance.now() - start) / set.cases.length;

const line = (label: string, count: Count) =>
  console.log(`${label.padEnd(12)}${(count.total ? `${percent(count)}%` : 'n/a').padStart(5)}   ${count.right}/${count.total}`);

console.log(`Provider: ${provider.name === 'http' ? process.env.AI_MODEL : provider.name}, ${set.cases.length} notes\n`);
line('Precision', report.precision);
line('Recall', report.recall);
line('Assignee', report.assignee);
line('Deadline', report.deadline);
line('Priority', report.priority);
console.log(`\nErrors: ${report.errors}. Average time per note: ${perCase.toFixed(perCase < 10 ? 1 : 0)} ms`);

if (report.mistakes.length) console.log('\nMistakes');
for (const { name, problems } of report.mistakes) console.log(`- ${name}: ${problems.join('; ')}`);
