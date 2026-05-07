import { forwardRef, useId, type InputHTMLAttributes } from 'react';

export interface NumberInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  ({ label, className = '', id, ...rest }, ref) => {
    const auto = useId();
    const inputId = id ?? auto;
    return (
      <div className="cap-field">
        <label className="cap-field__label" htmlFor={inputId}>
          {label}
        </label>
        <input
          ref={ref}
          id={inputId}
          type="number"
          className={`cap-field__input ${className}`.trim()}
          {...rest}
        />
      </div>
    );
  },
);

NumberInput.displayName = 'NumberInput';
