import { useState } from 'react';
import { Button } from '../atoms/Button';
import { TextArea } from '../atoms/TextArea';
import { Select } from '../atoms/Select';
import type { AuditPitchInputs } from '../../domain/GenerationDtos';

const PRICE_BANDS = [
  { value: '200-300', label: '$200 – $300' },
  { value: '300-500', label: '$300 – $500' },
] as const;

export interface AuditPitchFormProps {
  loading: boolean;
  onSubmit(inputs: AuditPitchInputs): void;
}

const INITIAL: AuditPitchInputs = {
  stack: '',
  statedProblem: '',
  priceBand: '300-500',
};

export function AuditPitchForm({ loading, onSubmit }: AuditPitchFormProps): JSX.Element {
  const [state, setState] = useState<AuditPitchInputs>(INITIAL);

  const submit = (): void => {
    if (state.stack.trim().length < 5 || state.statedProblem.trim().length < 10) {
      window.alert('Describe their stack and stated problem.');
      return;
    }
    onSubmit(state);
  };

  return (
    <div className="cap-form">
      <TextArea
        label="Prospect stack"
        rows={4}
        value={state.stack}
        onChange={(e) => setState({ ...state, stack: e.target.value })}
        placeholder="e.g. FastAPI + naive RAG + pgvector, no eval harness…"
      />
      <TextArea
        label="Stated problem"
        rows={4}
        value={state.statedProblem}
        onChange={(e) => setState({ ...state, statedProblem: e.target.value })}
        placeholder="What pain did the prospect mention? (latency, hallucinations, billing reconciliation…)"
      />
      <Select
        label="Audit price band"
        value={state.priceBand}
        options={PRICE_BANDS}
        onChange={(e) =>
          setState({ ...state, priceBand: e.target.value as AuditPitchInputs['priceBand'] })
        }
      />
      <Button onClick={submit} disabled={loading}>
        {loading ? 'Generating…' : 'Generate audit pitch'}
      </Button>
    </div>
  );
}
