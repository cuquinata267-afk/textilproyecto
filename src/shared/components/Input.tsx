import { forwardRef, useId } from 'react'
import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', id, ...props }, ref) => {
    const generatedId = useId()
    const inputId = id || generatedId

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-bold text-brand-darkest mb-1.5 ml-1">
            {label}
          </label>
        )}
        <input
          id={inputId}
          ref={ref}
          className={`block w-full px-4 py-3 bg-white border rounded-2xl shadow-sm focus:outline-none focus:ring-2 sm:text-sm transition-shadow ${
            error
              ? 'border-red-300 text-red-900 placeholder-red-300 focus:ring-red-500 focus:border-red-500'
              : 'border-brand-light/50 focus:ring-brand-blue focus:border-brand-blue placeholder-brand-dark/50'
          } ${className}`}
          {...props}
        />
        {error && <p className="mt-1.5 text-sm font-medium text-red-600 ml-1">{error}</p>}
      </div>
    )
  }
)

Input.displayName = 'Input'
