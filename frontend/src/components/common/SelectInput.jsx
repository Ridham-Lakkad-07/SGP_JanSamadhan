import React from 'react';

export const SelectInput = React.forwardRef(function SelectInput(
  { className = '', children, ...props },
  ref
) {
  return (
    <select
      ref={ref}
      className={`w-full rounded-lg border border-sky-100 bg-white px-3 py-2.5 text-sm shadow-sm outline-none transition focus:border-sky-700 focus:ring-2 focus:ring-amber-100 ${className}`}
      {...props}
    >
      {children}
    </select>
  );
});