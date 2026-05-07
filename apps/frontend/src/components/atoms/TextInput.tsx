import { forwardRef, useId, type InputHTMLAttributes } from 'react';

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  ({ label, className = '', id, type = 'text', ...rest }, ref) => {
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
          type={type}
          className={`cap-field__input ${className}`.trim()}
          {...rest}
        />
      </div>
    );
  },
);

TextInput.displayName = 'TextInput';
