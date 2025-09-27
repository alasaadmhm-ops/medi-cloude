'use client'

import React, { memo } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { Package, Settings, TrendingUp, ClipboardList, Link as LinkIcon, Ruler, Grid2X2, Store } from 'lucide-react'
import clsx from 'clsx'
import { Button } from '@/components/ui/button'

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
}

const navigationItems: NavItem[] = [
  {
    label: 'Items',
    href: '/dashboard/inventory/items',
    icon: Package,
  },
  {
    label: 'Transactions',
    href: '/dashboard/inventory/transactions',
    icon: TrendingUp,
  },
  {
    label: 'Supply Requests',
    href: '/dashboard/inventory/supply-requests',
    icon: ClipboardList,
  },
  {
    label: 'Procedure Items',
    href: '/dashboard/inventory/procedure-items',
    icon: LinkIcon,
  },
  {
    label: 'Units',
    href: '/dashboard/inventory/settings/units',
    icon: Ruler,
  },
  {
    label: 'Categories',
    href: '/dashboard/inventory/settings/categories',
    icon: Grid2X2,
  },
  {
    label: 'Suppliers',
    href: '/dashboard/inventory/settings/suppliers',
    icon: Store
  },
]

function InventoryNav() {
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

export default memo(InventoryNav)
