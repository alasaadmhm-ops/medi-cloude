import { clsx, type ClassValue } from "clsx"
import { useLocale } from "next-intl"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function money(amount: number | string) {
  if (typeof amount === 'string') {
    amount = parseFloat(amount)
  }

  if (!amount && typeof amount !== 'number') {
    return '--'
  }

  const locale = 'en-US'

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'KWD',
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  }).format(amount)
}