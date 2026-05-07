import { Select } from '../atoms/Select';
import { Button } from '../atoms/Button';
import {
  GENERATION_STATUSES,
  STATUS_LABELS,
  type GenerationStatus,
  type ListFilters,
} from '../../domain/HistoryDtos';
import { GENERATION_MODES, MODE_LABELS, type GenerationMode } from '../../domain/GenerationMode';

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  ...GENERATION_STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] })),
];

const MODE_OPTIONS = [
  { value: '', label: 'All modes' },
  ...GENERATION_MODES.map((m) => ({ value: m, label: MODE_LABELS[m] })),
];

export interface HistoryFiltersProps {
  filters: ListFilters;
  onChange(next: ListFilters): void;
}

export function HistoryFilters({ filters, onChange }: HistoryFiltersProps): JSX.Element {
  const setStatus = (v: string): void => {
    const next = { ...filters };
    if (v) next.status = v as GenerationStatus;
    else delete next.status;
    onChange(next);
  };
  const setMode = (v: string): void => {
    const next = { ...filters };
    if (v) next.mode = v as GenerationMode;
    else delete next.mode;
    onChange(next);
  };
  const toggleOverdue = (): void => {
    const next = { ...filters };
    if (filters.overdueOnly) delete next.overdueOnly;
    else next.overdueOnly = true;
    onChange(next);
  };

  return (
    <div className="cap-history-filters">
      <Select
        label="Status"
        value={filters.status ?? ''}
        options={STATUS_OPTIONS}
        onChange={(e) => setStatus(e.target.value)}
      />
      <Select
        label="Mode"
        value={filters.mode ?? ''}
        options={MODE_OPTIONS}
        onChange={(e) => setMode(e.target.value)}
      />
      <Button
        variant={filters.overdueOnly ? 'primary' : 'ghost'}
        onClick={toggleOverdue}
      >
        {filters.overdueOnly ? 'Showing overdue only' : 'Show overdue only'}
      </Button>
    </div>
  );
}
