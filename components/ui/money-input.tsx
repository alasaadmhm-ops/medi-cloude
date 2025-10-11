'use client'

import { Input } from '@/components/ui/input'
import { useCurrency } from '@/hooks/use-currency'
import { useState, useEffect } from 'react'

interface MoneyInputProps {
  value?: number
  onChange?: (value: number | undefined) => void
  onBlur?: () => void
  placeholder?: string
  className?: string
  disabled?: boolean
}

export function MoneyInput({
  value,
  onChange,
  onBlur,
  placeholder,
  className,
  disabled,
}: MoneyInputProps) {
  const { currencySymbol } = useCurrency()

  const formatDisplay = (val: number | string | undefined) => {
    if (val === undefined || val === null || val === '') return '0.000'
    const num = typeof val === 'string' ? parseFloat(val) : val
    if (isNaN(num)) return ''
    return num.toLocaleString('en-US', {
      minimumFractionDigits: 3,
      maximumFractionDigits: 3,
    })
  }

  const [inputValue, setInputValue] = useState(formatDisplay(value))

  useEffect(() => {
    if (disabled) {
      setInputValue(formatDisplay(value))
    }
  }, [value, disabled])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value
    setInputValue(raw) // let user type freely

    // Allow typing freely; only validate numeric pattern
    const cleaned = raw.replace(/[^0-9.]/g, '')
    const parts = cleaned.split('.')
    const safe =
      parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : cleaned

    // Don't force conversion yet — only update field if valid number
    const num = parseFloat(safe)
    if (!isNaN(num)) {
      onChange?.(num)
    } else if (safe === '' || safe === '.') {
      onChange?.(0)
    }
  }

  const handleBlur = () => {
    // When leaving input: format nicely
    setInputValue(formatDisplay(value))
    onBlur?.()
  }

  const handleFocus = () => {
    if (inputValue === '0.000') {
      setInputValue('')
    }
  }

  return (
    <div className="relative">
      <Input
        type="text"
        placeholder={placeholder}
        value={inputValue}
        onChange={handleChange}
        onBlur={handleBlur}
        className={className}
        onFocus={handleFocus}
        disabled={disabled}
      />
      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
        <span className="text-muted-foreground text-sm font-medium">
          {currencySymbol}
        </span>
      </div>
    </div>
  )
}

