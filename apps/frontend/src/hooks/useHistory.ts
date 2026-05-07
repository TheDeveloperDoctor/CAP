import { useCallback, useEffect, useState } from 'react';
import { ApiContainer } from '../lib/api/ApiContainer';
import { ApiError } from '../errors/ApiError';
import type { GenerationItem, ListFilters, UpdatePayload } from '../domain/HistoryDtos';

export interface HistoryState {
  items: GenerationItem[];
  loading: boolean;
  error: string;
}

export interface HistoryApi extends HistoryState {
  reload(filters?: ListFilters): Promise<void>;
  update(id: string, patch: UpdatePayload): Promise<void>;
  remove(id: string): Promise<void>;
}

const INITIAL: HistoryState = { items: [], loading: false, error: '' };

export function useHistory(initialFilters: ListFilters = {}): HistoryApi {
  const [state, setState] = useState<HistoryState>(INITIAL);
  const [filters, setFilters] = useState<ListFilters>(initialFilters);

  const reload = useCallback(async (next?: ListFilters) => {
    const effective = next ?? filters;
    if (next) setFilters(next);
    setState((s) => ({ ...s, loading: true, error: '' }));
    try {
      const items = await ApiContainer.history.list(effective);
      setState({ items, loading: false, error: '' });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to load history';
      setState({ items: [], loading: false, error: message });
    }
  }, [filters]);

  useEffect(() => {
    void reload(initialFilters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = useCallback(async (id: string, patch: UpdatePayload) => {
    const updated = await ApiContainer.history.update(id, patch);
    setState((s) => ({ ...s, items: s.items.map((it) => (it.id === id ? updated : it)) }));
  }, []);

  const remove = useCallback(async (id: string) => {
    await ApiContainer.history.delete(id);
    setState((s) => ({ ...s, items: s.items.filter((it) => it.id !== id) }));
  }, []);

  return { ...state, reload, update, remove };
}
