import { useState } from 'react';
import { Button } from '../atoms/Button';
import { TextArea } from '../atoms/TextArea';
import { Select } from '../atoms/Select';
import type { ColdDmInputs } from '../../domain/GenerationDtos';

const PLATFORMS = [
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'twitter', label: 'Twitter / X' },
  { value: 'email', label: 'Email' },
  { value: 'slack', label: 'Slack community' },
] as const;

const GOALS = [
  { value: 'start-conversation', label: 'Start a conversation' },
  { value: 'book-call', label: 'Book a 20-min call' },
  { value: 'offer-audit', label: 'Offer a free audit' },
] as const;

export interface ColdDmFormProps {
  loading: boolean;
  onSubmit(inputs: ColdDmInputs): void;
}

const INITIAL: ColdDmInputs = {
  target: '',
  platform: 'linkedin',
  goal: 'start-conversation',
};

export function ColdDmForm({ loading, onSubmit }: ColdDmFormProps): JSX.Element {
  const [state, setState] = useState<ColdDmInputs>(INITIAL);

  const submit = (): void => {
    if (state.target.trim().length < 10) {
      window.alert('Describe the target (at least 10 characters).');
      return;
    }
    onSubmit(state);
  };

  return (
    <div className="cap-form">
      <TextArea
        label="Target description"
        rows={5}
        value={state.target}
        onChange={(e) => setState({ ...state, target: e.target.value })}
        placeholder="Who are you messaging? Their role, product, stack, recent post…"
      />
      <Select
        label="Platform"
        value={state.platform}
        options={PLATFORMS}
        onChange={(e) => setState({ ...state, platform: e.target.value as ColdDmInputs['platform'] })}
      />
      <Select
        label="Goal"
        value={state.goal}
        options={GOALS}
        onChange={(e) => setState({ ...state, goal: e.target.value as ColdDmInputs['goal'] })}
      />
      <Button onClick={submit} disabled={loading}>
        {loading ? 'Generating…' : 'Generate DM'}
      </Button>
    </div>
  );
}
