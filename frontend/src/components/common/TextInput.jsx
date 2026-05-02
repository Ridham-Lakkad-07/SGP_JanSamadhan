import React from 'react';

const TextInput = React.forwardRef(function TextInput({ className = '', type = 'text', ...props }, ref) {
  // For OTP fields, restrict to digits only and trim whitespace
  const handleInput = (e) => {
    if (props.name === 'otp') {
      e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6);
    }
    if (props.onInput) props.onInput(e);
  };
  return (
    <input
      ref={ref}
      type={type}
      className={`w-full rounded-lg border border-sky-100 bg-white px-3 py-2.5 text-sm shadow-sm outline-none transition placeholder:text-slate-400 focus:border-sky-700 focus:ring-2 focus:ring-amber-100 ${className}`}
      autoComplete={props.name === 'otp' ? 'one-time-code' : undefined}
      inputMode={props.name === 'otp' ? 'numeric' : undefined}
      pattern={props.name === 'otp' ? '\\d{6}' : undefined}
      maxLength={props.name === 'otp' ? 6 : props.maxLength}
      onInput={handleInput}
      {...props}
    />
  );
});

export { TextInput };