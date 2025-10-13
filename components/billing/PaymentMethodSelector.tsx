'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { CreditCard, Wallet, Globe, ShoppingBag } from 'lucide-react';
import { useTranslations } from 'next-intl';

type PaymentMethod = 'cash' | 'online' | 'tabby' | 'card';

interface PaymentMethodSelectorProps {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
  className?: string;
  label?: string;
}

const paymentMethods = [
  {
    value: 'cash' as const,
    labelKey: 'payment_methods.cash',
    icon: Wallet,
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    value: 'card' as const,
    labelKey: 'payment_methods.card',
    icon: CreditCard,
    iconColor: 'text-blue-600 dark:text-blue-400',
  },
  {
    value: 'online' as const,
    labelKey: 'payment_methods.online',
    icon: Globe,
    iconColor: 'text-violet-600 dark:text-violet-400',
  },
  {
    value: 'tabby' as const,
    labelKey: 'payment_methods.tabby',
    icon: ShoppingBag,
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
];

export default function PaymentMethodSelector({
  value,
  onChange,
  className,
  label
}: PaymentMethodSelectorProps) {
  const t = useTranslations('billing');
  const defaultLabel = t('select_payment_method');
  
  return (
    <div className={cn('space-y-3', className)}>
      {(label || defaultLabel) && (
        <p className="text-sm font-medium text-muted-foreground">{label || defaultLabel}</p>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {paymentMethods.map((method) => {
          const Icon = method.icon;
          const isSelected = value === method.value;

          return (
            <button
              key={method.value}
              type="button"
              onClick={() => onChange(method.value)}
              className={cn(
                'relative flex flex-col items-center justify-center p-4 rounded-lg border transition-all',
                'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary',
                isSelected
                  ? 'border-primary bg-primary/5 shadow-sm'
                  : 'border-border hover:border-primary/50 hover:bg-accent/50'
              )}
            >
              {/* Icon */}
              <Icon className={cn(
                'w-8 h-8 mb-2',
                isSelected ? 'text-primary' : method.iconColor
              )} />

              {/* Label */}
              <span className={cn(
                'font-medium text-sm',
                isSelected ? 'text-foreground' : 'text-muted-foreground'
              )}>
                {t(method.labelKey)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

