import type { GenerationMode } from '../../domain/GenerationMode';
import type { GenerationInputs } from '../../domain/GenerationDtos';
import { ProposalForm } from './ProposalForm';
import { ColdDmForm } from './ColdDmForm';
import { FollowUpForm } from './FollowUpForm';
import { AuditPitchForm } from './AuditPitchForm';

export interface ActiveFormProps {
  mode: GenerationMode;
  loading: boolean;
  onSubmit(inputs: GenerationInputs): void;
}

const RENDERERS: Readonly<Record<GenerationMode, (p: ActiveFormProps) => JSX.Element>> = {
  proposal: ({ loading, onSubmit }) => <ProposalForm loading={loading} onSubmit={onSubmit} />,
  'cold-dm': ({ loading, onSubmit }) => <ColdDmForm loading={loading} onSubmit={onSubmit} />,
  'follow-up': ({ loading, onSubmit }) => <FollowUpForm loading={loading} onSubmit={onSubmit} />,
  'audit-pitch': ({ loading, onSubmit }) => (
    <AuditPitchForm loading={loading} onSubmit={onSubmit} />
  ),
};

export function ActiveForm(props: ActiveFormProps): JSX.Element {
  return RENDERERS[props.mode](props);
}
