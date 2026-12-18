
import { useId } from 'react'
import type { InputHTMLAttributes } from 'react'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string
  error?: string
}

export function Input({
  label,
  error,
  id,
  ...props
}: InputProps) {
  const generatedId = useId()
  const inputId = id || generatedId

  return (
    <div className="ui-input-group">
      {label && <label htmlFor={inputId}>{label}</label>}

      <input
        id={inputId}
        className={`ui-input ${error ? 'ui-input-error' : ''}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : undefined}
        {...props}
      />

      {error && (
        <span
          id={`${inputId}-error`}
          className="ui-input-message"
        >
          {error}
        </span>
      )}
    </div>
  )
}
