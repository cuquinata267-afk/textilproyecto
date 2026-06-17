import React from 'react'
import type { ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger'
  size?: 'sm' | 'md' | 'lg'
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-bold rounded-2xl focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-300'
  
  const variants = {
    primary: 'text-white bg-brand-blue hover:bg-brand-dark focus:ring-brand-blue shadow-md hover:shadow-lg',
    secondary: 'text-brand-darkest bg-brand-lightest hover:bg-brand-light focus:ring-brand-light border border-brand-light/50',
    danger: 'text-white bg-red-600 hover:bg-red-700 focus:ring-red-500 shadow-md',
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-5 py-2.5 text-base',
    lg: 'px-6 py-3 text-lg',
  }

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className} disabled:opacity-50 disabled:cursor-not-allowed`}
      {...props}
    >
      {children}
    </button>
  )
}

Button.displayName = 'Button'
