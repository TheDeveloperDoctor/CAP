import { forwardRef, type ButtonHTMLAttributes } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', className = '', type = 'button', ...rest }, ref) => {
    const cls = `cap-btn cap-btn--${variant} ${className}`.trim();
    return <button ref={ref} type={type} className={cls} {...rest} />;
  },
);

Button.displayName = 'Button';
