import { forwardRef, useCallback, useEffect, useState } from 'react';
import { Clipboard } from '../../lib/Clipboard';
import { Button } from './Button';

export interface CopyButtonProps {
  text: string;
  disabled?: boolean;
}

const COPIED_LABEL_MS = 2000;

export const CopyButton = forwardRef<HTMLButtonElement, CopyButtonProps>(
  ({ text, disabled }, ref) => {
    const [copied, setCopied] = useState(false);

    useEffect(() => {
      if (!copied) return undefined;
      const id = window.setTimeout(() => setCopied(false), COPIED_LABEL_MS);
      return () => window.clearTimeout(id);
    }, [copied]);

    const onClick = useCallback(async () => {
      const ok = await Clipboard.copy(text);
      if (ok) setCopied(true);
    }, [text]);

    return (
      <Button
        ref={ref}
        variant="ghost"
        onClick={onClick}
        disabled={disabled || !text}
        aria-label="Copy generated output"
      >
        {copied ? 'Copied' : 'Copy'}
      </Button>
    );
  },
);

CopyButton.displayName = 'CopyButton';
