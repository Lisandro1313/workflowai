import type { SuggestRequest, TaskInput } from '../schemas';
import { createHttpProvider } from './http';
import { simulatedProvider } from './simulated';

/** Anything that can turn meeting notes into tasks. */
export interface AiProvider {
  name: 'simulated' | 'http';
  suggestTasks(request: SuggestRequest): Promise<TaskInput[]>;
}

/** Simulated unless AI_PROVIDER=http, so the project runs with no keys and no cost. */
export function getProvider(env: Record<string, string | undefined> = process.env): AiProvider {
  const choice = env.AI_PROVIDER || 'simulated';
  if (choice === 'simulated') return simulatedProvider;
  if (choice !== 'http') throw new Error(`Unknown AI_PROVIDER: ${choice}`);
  if (!env.AI_BASE_URL || !env.AI_MODEL) throw new Error('AI_BASE_URL and AI_MODEL are required');
  return createHttpProvider({ baseUrl: env.AI_BASE_URL, model: env.AI_MODEL, apiKey: env.AI_API_KEY });
}
