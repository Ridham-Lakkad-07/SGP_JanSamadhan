import { Spinner } from './Spinner';

const variantClasses = {
  primary: 'bg-sky-900 text-white hover:bg-amber-500 hover:text-slate-900 focus:ring-amber-200',
  secondary: 'bg-white text-sky-900 border border-sky-100 hover:bg-sky-50 focus:ring-sky-100',
  danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-300',
};

export function Button({
  type = 'button',
  children,
  className = '',
  isLoading = false,
  disabled = false,
  variant = 'primary',
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={isLoading || disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 font-medium transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${variantClasses[variant]} ${className}`}
      {...rest}
    >
      {isLoading ? <Spinner size="sm" /> : null}
      <span>{children}</span>
    </button>
  );
}