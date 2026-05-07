import { GENERATION_MODES, MODE_LABELS, type GenerationMode } from '../../domain/GenerationMode';

export interface TabBarProps {
  active: GenerationMode;
  onChange(mode: GenerationMode): void;
}

export function TabBar({ active, onChange }: TabBarProps): JSX.Element {
  return (
    <nav className="cap-tabs" role="tablist" aria-label="Generation modes">
      {GENERATION_MODES.map((mode) => {
        const isActive = mode === active;
        return (
          <button
            key={mode}
            role="tab"
            aria-selected={isActive}
            className={`cap-tab ${isActive ? 'cap-tab--active' : ''}`.trim()}
            onClick={() => onChange(mode)}
            type="button"
          >
            {MODE_LABELS[mode]}
          </button>
        );
      })}
    </nav>
  );
}
