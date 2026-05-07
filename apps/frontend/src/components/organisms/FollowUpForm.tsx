import { useState } from 'react';
import { Button } from '../atoms/Button';
import { TextArea } from '../atoms/TextArea';
import { NumberInput } from '../atoms/NumberInput';
import type { FollowUpInputs } from '../../domain/GenerationDtos';

export interface FollowUpFormProps {
  loading: boolean;
  onSubmit(inputs: FollowUpInputs): void;
}

const INITIAL: FollowUpInputs = {
  originalMessage: '',
  daysSince: 5,
  prospectContext: '',
};

const MIN_DAYS = 1;
const MAX_DAYS = 180;

export function FollowUpForm({ loading, onSubmit }: FollowUpFormProps): JSX.Element {
  const [state, setState] = useState<FollowUpInputs>(INITIAL);

  const submit = (): void => {
    if (state.originalMessage.trim().length < 10 || state.prospectContext.trim().length < 10) {
      window.alert('Provide both your original message and prospect context.');
      return;
    }
    onSubmit(state);
  };

  const onDays = (value: string): void => {
    const parsed = Number.parseInt(value, 10);
    if (Number.isNaN(parsed)) return;
    const clamped = Math.min(MAX_DAYS, Math.max(MIN_DAYS, parsed));
    setState({ ...state, daysSince: clamped });
  };

  return (
    <div className="cap-form">
      <TextArea
        label="Your original message"
        rows={5}
        value={state.originalMessage}
        onChange={(e) => setState({ ...state, originalMessage: e.target.value })}
        placeholder="Paste the proposal/DM you sent originally…"
      />
      <NumberInput
        label="Days since you sent it"
        min={MIN_DAYS}
        max={MAX_DAYS}
        value={state.daysSince}
        onChange={(e) => onDays(e.target.value)}
      />
      <TextArea
        label="Prospect context"
        rows={4}
        value={state.prospectContext}
        onChange={(e) => setState({ ...state, prospectContext: e.target.value })}
        placeholder="What is the prospect building? Stack, product, pain points…"
      />
      <Button onClick={submit} disabled={loading}>
        {loading ? 'Generating…' : 'Generate follow-up'}
      </Button>
    </div>
  );
}
