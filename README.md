# WorkflowAI

A small task board and agenda for a team, with one extra: paste your meeting notes and get a list of suggested tasks. You choose which ones go to the board. The interface is in Spanish.

![Meeting notes turned into suggested tasks](docs/notes.png)

## What works

- **Notes to tasks, with a person in charge:** nothing reaches the board until someone accepts it. It finds the task, the person, the due date, the priority and the category.
- **Task board** with three columns: create, move and delete tasks.
- **Agenda:** create and confirm meetings.
- **Summary and report** for each person.

![Task board](docs/board.png)

## About the "AI"

By default **there is no AI model**: the suggestions come from simple text rules in [`simulated.ts`](src/lib/ai/simulated.ts), and the screen says so. This way the project runs with no keys and no cost.

There is also a provider for a real model, for any server with a `/chat/completions` endpoint. It is tested against a fake local server, not against a real model. To try it, copy `.env.example` to `.env.local` and set `AI_PROVIDER=http`.

## How good is it?

`npm run eval` scores the suggestions against notes labeled by hand: real tasks, things already done, decisions *not* to do something, and an instruction hidden in the text.

| Text rules | Precision | Recall | Right deadline |
|---|---|---|---|
| 24 notes, first version | 83% | 76% | 83% |
| 24 notes, now | 93% | 85% | 100% |
| 12 held-out notes, first version | 67% | 62% | 67% |
| 12 held-out notes, now | 91% | 77% | 83% |

Precision is how many suggestions were real tasks. Recall is how many real tasks it found. The held-out notes were not used to adjust the rules. Deadlines only count when the notes give one.

The first run showed what to fix: "no hay que" (we don't need to) became a task, and "15 de abril" was ignored. What is left needs context, such as "yo me encargo" (I'll do it) or a plan that changes in the next sentence. That is where a model should help, and the same command measures it:

```bash
AI_PROVIDER=http AI_BASE_URL=http://localhost:11434/v1 AI_MODEL=your-model npm run eval
npm run eval -- held-out
```

The tests fail if a change lowers the score of the rules. The set is small and was written for this project, so use it to compare versions, not to predict results with real meetings. No real model has been scored yet.

## Run it

You need Node.js 22.12 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000 and pick a profile.

```bash
npm test        # rules, board, API and both providers
npm run build
```

## How it works

```
Notes -> POST /api/suggest -> provider -> checked tasks -> you confirm -> board (localStorage)
```

| File | Job |
|---|---|
| `src/app/api/suggest/route.ts` | The API: limits, validation and errors |
| `src/lib/ai/` | The two providers, behind the same interface |
| `src/lib/schemas.ts` | The rules (Zod) shared by the forms, the API and the saved data |
| `evals/` | Labeled notes and the scoring |
| `src/lib/board.ts` | Board operations, as plain functions |
| `src/components/` | One component per section |

Limits of the API: JSON only, 20 KB per request, 4,000 characters of notes, 10 tasks per answer, 20 requests per minute and 20 seconds of waiting for the real provider. What a model answers is validated like any other input.

## Limits of the project

- There are no accounts: the profiles are sample people and there is no password.
- The board is saved only in your browser. It is not shared with other people.
- The request limit lives in memory, so each server process counts on its own.
- Before publishing it with a paid model, it needs real sign-in.

Built with Next.js, React, TypeScript, Tailwind CSS, Zod and Vitest.
