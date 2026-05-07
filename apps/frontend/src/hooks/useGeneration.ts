import { useCallback, useState } from 'react';
import { ApiContainer } from '../lib/api/ApiContainer';
import { ApiError } from '../errors/ApiError';
import type { GenerationMode } from '../domain/GenerationMode';
import type { GenerationInputs } from '../domain/GenerationDtos';

export interface GenerationState {
  output: string;
  loading: boolean;
  error: string;
}

export interface GenerationApi extends GenerationState {
  run(mode: GenerationMode, inputs: GenerationInputs): Promise<void>;
  reset(): void;
}

const INITIAL: GenerationState = { output: '', loading: false, error: '' };

export function useGeneration(): GenerationApi {
  const [state, setState] = useState<GenerationState>(INITIAL);

  const run = useCallback(async (mode: GenerationMode, inputs: GenerationInputs) => {
    setState({ output: '', loading: true, error: '' });
    try {
      const res = await ApiContainer.generation.generate({ mode, inputs });
      setState({ output: res.output, loading: false, error: '' });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Generation failed';
      setState({ output: '', loading: false, error: message });
    }
  }, []);

  const reset = useCallback(() => setState(INITIAL), []);

  return { ...state, run, reset };
}
