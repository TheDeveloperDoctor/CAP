import { useState } from 'react';
import { Button } from '../atoms/Button';
import { TextArea } from '../atoms/TextArea';
import { Select } from '../atoms/Select';
import type { ProposalInputs } from '../../domain/GenerationDtos';

const PLATFORMS = [
  { value: 'upwork', label: 'Upwork' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'email', label: 'Email' },
  { value: 'other', label: 'Other' },
] as const;

const TONES = [
  { value: 'senior-direct', label: 'Senior / Direct' },
  { value: 'consultative', label: 'Consultative' },
  { value: 'concise', label: 'Concise' },
] as const;

export interface ProposalFormProps {
  loading: boolean;
  onSubmit(inputs: ProposalInputs): void;
}

const INITIAL: ProposalInputs = {
  jobDescription: '',
  platform: 'upwork',
  tone: 'senior-direct',
};

export function ProposalForm({ loading, onSubmit }: ProposalFormProps): JSX.Element {
  const [state, setState] = useState<ProposalInputs>(INITIAL);

  const submit = (): void => {
    if (state.jobDescription.trim().length < 20) {
      window.alert('Paste a job description (at least 20 characters).');
      return;
    }
    onSubmit(state);
  };

  return (
    <div className="cap-form">
      <TextArea
        label="Job description / client brief"
        rows={8}
        value={state.jobDescription}
        onChange={(e) => setState({ ...state, jobDescription: e.target.value })}
        placeholder="Paste the full Upwork posting or client brief here…"
      />
      <Select
        label="Platform"
        value={state.platform}
        options={PLATFORMS}
        onChange={(e) => setState({ ...state, platform: e.target.value as ProposalInputs['platform'] })}
      />
      <Select
        label="Tone"
        value={state.tone}
        options={TONES}
        onChange={(e) => setState({ ...state, tone: e.target.value as ProposalInputs['tone'] })}
      />
      <Button onClick={submit} disabled={loading}>
        {loading ? 'Generating…' : 'Generate proposal'}
      </Button>
    </div>
  );
}
