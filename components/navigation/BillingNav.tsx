'use client'

import React, { memo } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { Receipt, CreditCard, Calendar, BarChart3 } from 'lucide-react'
import clsx from 'clsx'
import { Button } from '@/components/ui/button'

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
}

const navigationItems: NavItem[] = [
  {
    label: 'Invoices',
    href: '/dashboard/billing/invoices',
    icon: Receipt,
  },
  {
    label: 'Payments',
    href: '/dashboard/billing/payments',
    icon: CreditCard,
  },
  {
    label: 'Installments',
    href: '/dashboard/billing/installments',
    icon: Calendar,
  },
  {
    label: 'Reports',
    href: '/dashboard/billing/reports',
    icon: BarChart3,
  }
]

interface BillingNavProps {
  isMobile?: boolean
}

function BillingNav() {
  const pathname = usePathname()

  return (
    <nav className="flex flex-col gap-1 p-2">
      {navigationItems.map((item) => {
        const isActive = pathname === item.href
        const Icon = item.icon

        return (
          <Link key={item.href} href={item.href}>
            <Button
              variant={isActive ? 'default' : 'ghost'}
              className={clsx(
                'w-full justify-start gap-3 h-10 px-3 text-sm font-medium transition-all',
                isActive
                  ? 'bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Button>
          </Link>
        )
      })}
    </nav>
  )
}

export default memo(BillingNav)
