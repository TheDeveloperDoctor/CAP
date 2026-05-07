export interface ErrorBannerProps {
  message: string;
}

export function ErrorBanner({ message }: ErrorBannerProps): JSX.Element | null {
  if (!message) return null;
  return (
    <div className="cap-error" role="alert">
      {message}
    </div>
  );
}
