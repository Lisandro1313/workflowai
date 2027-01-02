import type { AiProvider } from '../src/lib/ai/provider';
import type { TaskInput } from '../src/lib/schemas';

export interface ExpectedTask {
  /** A word that has to appear in the title or the description. */
  find: string;
  assignedTo: string;
  /** Left out when the notes do not say it, so nobody is scored on a guess. */
  deadline?: string;
  priority?: TaskInput['priority'];
}

export interface EvalSet {
  today: string;
  cases: { name: string; notes: string; tasks: ExpectedTask[] }[];
}

export interface Count {
  right: number;
  total: number;
}

export interface Report {
  /** Of the tasks it suggested, how many were real. */
  precision: Count;
  /** Of the real tasks, how many it found. */
  recall: Count;
  assignee: Count;
  deadline: Count;
  priority: Count;
  /** Cases where the provider failed. Their tasks count as missed. */
  errors: number;
  mistakes: { name: string; problems: string[] }[];
}

const normalize = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');

export async function evaluate(provider: AiProvider, set: EvalSet): Promise<Report> {
  const count = (): Count => ({ right: 0, total: 0 });
  const report: Report = {
    precision: count(), recall: count(), assignee: count(), deadline: count(), priority: count(),
    errors: 0, mistakes: [],
  };

  for (const { name, notes, tasks: expected } of set.cases) {
    const problems: string[] = [];
    let suggested: TaskInput[] = [];
    try {
      suggested = await provider.suggestTasks({ notes, today: set.today });
    } catch (error) {
      report.errors += 1;
      problems.push(`failed: ${(error as Error).name}`);
    }

    const left = [...suggested];
    for (const want of expected) {
      // The title is the better clue: a description can quote a whole sentence.
      const inText = (read: (task: TaskInput) => string) =>
        left.findIndex((task) => normalize(read(task)).includes(normalize(want.find)));
      const byTitle = inText((task) => task.title);
      const index = byTitle >= 0 ? byTitle : inText((task) => task.description);

      report.recall.total += 1;
      if (index < 0) {
        problems.push(`missed "${want.find}"`);
        continue;
      }
      report.recall.right += 1;
      const [got] = left.splice(index, 1);

      for (const [field, key] of [['assignee', 'assignedTo'], ['deadline', 'deadline'], ['priority', 'priority']] as const) {
        if (want[key] === undefined) continue;
        report[field].total += 1;
        if (got[key] === want[key]) report[field].right += 1;
        else problems.push(`"${want.find}" ${field}: ${got[key]} instead of ${want[key]}`);
      }
    }

    report.precision.total += suggested.length;
    report.precision.right += suggested.length - left.length;
    for (const extra of left) problems.push(`not a task: "${extra.title}"`);
    if (problems.length) report.mistakes.push({ name, problems });
  }
  return report;
}

export const percent = ({ right, total }: Count) => (total ? Math.round((right / total) * 100) : 0);
