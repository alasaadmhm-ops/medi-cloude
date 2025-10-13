'use client'

import React, { useState, useEffect } from 'react'
import { parsePhoneNumber, isValidPhoneNumber, AsYouType, CountryCode } from 'libphonenumber-js'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { AlertCircle } from 'lucide-react'
import { KW, SA, AE, BH, QA, OM } from 'country-flag-icons/react/3x2'

interface PhoneInputProps {
  value?: string
  onChange?: (value: string) => void
  disabled?: boolean
  placeholder?: string
  className?: string
  defaultCountry?: CountryCode
}

// GCC Countries with their codes and flag components
const COUNTRIES = [
  { code: 'KW' as CountryCode, dialCode: '+965', name: 'Kuwait', Flag: KW },
  { code: 'SA' as CountryCode, dialCode: '+966', name: 'Saudi Arabia', Flag: SA },
  { code: 'AE' as CountryCode, dialCode: '+971', name: 'UAE', Flag: AE },
  { code: 'BH' as CountryCode, dialCode: '+973', name: 'Bahrain', Flag: BH },
  { code: 'QA' as CountryCode, dialCode: '+974', name: 'Qatar', Flag: QA },
  { code: 'OM' as CountryCode, dialCode: '+968', name: 'Oman', Flag: OM },
]

export default function PhoneInput({
  value = '',
  onChange,
  disabled = false,
  placeholder = '',
  className,
  defaultCountry = 'KW',
}: PhoneInputProps) {
  const [selectedCountry, setSelectedCountry] = useState(() => {
    // Try to extract country from value if it exists
    if (value) {
      try {
        const phoneNumber = parsePhoneNumber(value)
        if (phoneNumber) {
          const country = COUNTRIES.find(c => c.code === phoneNumber.country)
          return country?.dialCode || '+965'
        }
      } catch {
        // If parsing fails, use default
      }
    }
    return COUNTRIES.find(c => c.code === defaultCountry)?.dialCode || '+965'
  })

  const [phoneNumber, setPhoneNumber] = useState(() => {
    // Extract just the number part from the full international format
    if (value && value.startsWith('+')) {
      const country = COUNTRIES.find(c => value.startsWith(c.dialCode))
      if (country) {
        return value.substring(country.dialCode.length)
      }
    }
    return value
  })

  const [formattedNumber, setFormattedNumber] = useState('')
  const [isValid, setIsValid] = useState(true)
  const [showWarning, setShowWarning] = useState(false)

  // Get country code from dial code
  const getCountryCode = (dialCode: string): CountryCode => {
    const country = COUNTRIES.find(c => c.dialCode === dialCode)
    return (country?.code || 'KW') as CountryCode
  }

  // Format and validate phone number
  useEffect(() => {
    if (!phoneNumber) {
      setFormattedNumber('')
      setIsValid(true)
      setShowWarning(false)
      onChange?.('')
      return
    }

    const countryCode = getCountryCode(selectedCountry)
    const fullNumber = `${selectedCountry}${phoneNumber.replace(/\D/g, '')}`

    // Format the number as user types
    try {
      const formatter = new AsYouType(countryCode)
      const formatted = formatter.input(phoneNumber)
      setFormattedNumber(formatted)

      // Validate the number
      const valid = isValidPhoneNumber(fullNumber, countryCode)
      setIsValid(valid)
      setShowWarning(!valid && phoneNumber.length > 3)

      // Return the full international format
      onChange?.(fullNumber)
    } catch (error) {
      setFormattedNumber(phoneNumber)
      setIsValid(false)
      setShowWarning(phoneNumber.length > 3)
      onChange?.(fullNumber)
    }
  }, [phoneNumber, selectedCountry, onChange])

  const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Only allow digits and formatting characters
    const cleaned = e.target.value.replace(/[^\d\s\-()]/g, '')
    setPhoneNumber(cleaned)
  }

  const handleCountryChange = (dialCode: string) => {
    setSelectedCountry(dialCode)
    // Reset validation when country changes
    if (phoneNumber) {
      const countryCode = getCountryCode(dialCode)
      const fullNumber = `${dialCode}${phoneNumber.replace(/\D/g, '')}`
      const valid = isValidPhoneNumber(fullNumber, countryCode)
      setIsValid(valid)
      setShowWarning(!valid && phoneNumber.length > 3)
    }
  }

  return (
    <div className={cn('w-full', className)}>
      <div className="flex gap-2">
        <Select
          value={selectedCountry}
          onValueChange={handleCountryChange}
          disabled={disabled}
        >
          <SelectTrigger className="w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {COUNTRIES.map((country) => (
              <SelectItem key={country.code} value={country.dialCode}>
                <span className="flex items-center gap-2">
                  <country.Flag className="w-5 h-4 object-cover" />
                  <span>{country.dialCode}</span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Input
          type="tel"
          value={formattedNumber || phoneNumber}
          onChange={handlePhoneNumberChange}
          disabled={disabled}
          placeholder={placeholder || 'XXXX XXXX'}
          className={cn(
            'flex-1',
            !isValid && showWarning && 'border-yellow-500 focus-visible:ring-yellow-500/50'
          )}
        />
      </div>

      {showWarning && !isValid && (
        <div className="flex items-center gap-1.5 mt-1.5 text-xs text-yellow-600 dark:text-yellow-500">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>Phone number may be invalid for {COUNTRIES.find(c => c.dialCode === selectedCountry)?.name}</span>
        </div>
      )}
    </div>
  )
}
