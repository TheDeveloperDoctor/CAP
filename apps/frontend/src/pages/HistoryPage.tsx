import { useState } from 'react';
import { HistoryFilters } from '../components/organisms/HistoryFilters';
import { HistoryRow } from '../components/organisms/HistoryRow';
import { ErrorBanner } from '../components/molecules/ErrorBanner';
import { LoadingDots } from '../components/molecules/LoadingDots';
import { useHistory } from '../hooks/useHistory';
import type { ListFilters } from '../domain/HistoryDtos';

export function HistoryPage(): JSX.Element {
  const [filters, setFilters] = useState<ListFilters>({});
  const history = useHistory(filters);

  const onFilterChange = (next: ListFilters): void => {
    setFilters(next);
    void history.reload(next);
  };

  return (
    <section className="cap-history">
      <HistoryFilters filters={filters} onChange={onFilterChange} />
      <ErrorBanner message={history.error} />
      {history.loading ? <LoadingDots /> : null}
      {!history.loading && history.items.length === 0 ? (
        <p className="cap-history__empty">
          No prospects yet. Generate a proposal, DM, follow-up, or audit pitch — it will land here so
          you can track replies and re-reach.
        </p>
      ) : null}
      <div className="cap-history__list">
        {history.items.map((item) => (
          <HistoryRow
            key={item.id}
            item={item}
            onUpdate={history.update}
            onDelete={history.remove}
          />
        ))}
      </div>
    </section>
  );
}
