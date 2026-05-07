import { useState } from 'react';
import { TabBar } from '../components/molecules/TabBar';
import { ActiveForm } from '../components/organisms/ActiveForm';
import { LoadingDots } from '../components/molecules/LoadingDots';
import { OutputPanel } from '../components/molecules/OutputPanel';
import { ErrorBanner } from '../components/molecules/ErrorBanner';
import { useGeneration } from '../hooks/useGeneration';
import type { GenerationMode } from '../domain/GenerationMode';
import type { GenerationInputs } from '../domain/GenerationDtos';

export interface GeneratePageProps {
  onGenerated?(): void;
}

export function GeneratePage({ onGenerated }: GeneratePageProps): JSX.Element {
  const [mode, setMode] = useState<GenerationMode>('proposal');
  const generation = useGeneration();

  const onSubmit = async (inputs: GenerationInputs): Promise<void> => {
    await generation.run(mode, inputs);
    onGenerated?.();
  };

  const onTabChange = (next: GenerationMode): void => {
    setMode(next);
    generation.reset();
  };

  return (
    <section>
      <TabBar active={mode} onChange={onTabChange} />
      <ActiveForm mode={mode} loading={generation.loading} onSubmit={(i) => void onSubmit(i)} />
      <ErrorBanner message={generation.error} />
      {generation.loading ? <LoadingDots /> : null}
      <OutputPanel text={generation.output} />
    </section>
  );
}
