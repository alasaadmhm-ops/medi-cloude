'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useTranslations } from 'next-intl'

interface CrudSearchInputProps {
  value: string
  onSearch: (query: string) => void
  onClear: () => void
  placeholder?: string
  debounceMs?: number
  className?: string
}

export default function CrudSearchInput({
  value,
  onSearch,
  onClear,
  placeholder,
  debounceMs = 300,
  className = '',
}: CrudSearchInputProps) {
  const t = useTranslations()
  const [inputValue, setInputValue] = useState(value)

  // Debounce search function
  const debouncedSearch = useCallback(
    (query: string) => {
      const timer = setTimeout(() => {
        onSearch(query)
      }, debounceMs)

      return () => clearTimeout(timer)
    },
    [onSearch, debounceMs]
  )

  // Handle input change with debouncing
  useEffect(() => {
    if (inputValue !== value) {
      const cleanup = debouncedSearch(inputValue)
      return cleanup
    }
  }, [inputValue, value, debouncedSearch])

  // Sync external value changes
  useEffect(() => {
    if (value !== inputValue) {
      setInputValue(value)
    }
  }, [value])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    setInputValue(newValue)
  }

  const handleClear = () => {
    setInputValue('')
    onClear()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      handleClear()
    }
  }

  return (
    <div className={`relative ${className}`}>
      <Search className="absolute start-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
      <Input
        type="text"
        placeholder={placeholder || t('common.search') || 'Search...'}
        value={inputValue}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        className="pl-10 pr-10"
      />
      {inputValue && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleClear}
          className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 hover:bg-muted"
          title={t('common.clear') || 'Clear search'}
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  )
}
