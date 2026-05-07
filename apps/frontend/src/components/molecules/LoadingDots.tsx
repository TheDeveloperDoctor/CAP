export function LoadingDots(): JSX.Element {
  return (
    <div className="cap-loading" role="status" aria-live="polite">
      <span className="cap-loading__dot" aria-hidden="true" />
      <span className="cap-loading__dot" aria-hidden="true" />
      <span className="cap-loading__dot" aria-hidden="true" />
      <span className="cap-loading__label">Generating…</span>
    </div>
  );
}
