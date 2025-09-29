import { clsx, type ClassValue } from "clsx"
import { useLocale } from "next-intl"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function money(amount: number | string) {
  if (typeof amount === 'string') {
    amount = Number(amount)
  }

  const locale = useLocale()

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'KWD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(amount))
}