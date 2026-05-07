import { CopyButton } from '../atoms/CopyButton';

export interface OutputPanelProps {
  text: string;
}

export function OutputPanel({ text }: OutputPanelProps): JSX.Element | null {
  if (!text) return null;
  return (
    <section className="cap-output" aria-label="Generated output">
      <header className="cap-output__header">
        <span className="cap-output__label">Output</span>
        <CopyButton text={text} />
      </header>
      <pre className="cap-output__body">{text}</pre>
    </section>
  );
}
