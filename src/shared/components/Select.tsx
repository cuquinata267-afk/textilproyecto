import { forwardRef } from 'react'
import type { SelectHTMLAttributes } from 'react'

interface SelectOption {
  value: string
  label: string
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  options: SelectOption[]
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, className = '', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-bold text-brand-darkest mb-1.5 ml-1">
            {label}
          </label>
        )}
        <select
          ref={ref}
          className={`block w-full px-4 py-3 bg-white border rounded-2xl shadow-sm focus:outline-none focus:ring-2 sm:text-sm transition-shadow appearance-none ${
            error
              ? 'border-red-300 text-red-900 focus:ring-red-500 focus:border-red-500'
              : 'border-brand-light/50 focus:ring-brand-blue focus:border-brand-blue'
          } ${className}`}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {error && <p className="mt-1.5 text-sm font-medium text-red-600 ml-1">{error}</p>}
      </div>
    )
  }
)

Select.displayName = 'Select'
