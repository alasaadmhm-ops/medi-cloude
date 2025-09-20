'use client'

import React, { memo } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { FlaskConical, Layers, Package, ShoppingCart } from 'lucide-react'
import clsx from 'clsx'
import { Button } from '@/components/ui/button'
import { useRolePermissions } from '@/hooks/use-role-permissions'

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
  canAccess?: boolean
}

function LabNav() {
  const pathname = usePathname()

  const { canManageLabOrders } = useRolePermissions()

  const navigationItems: NavItem[] = [
    {
      label: 'Labs',
      href: '/dashboard/lab/labs',
      icon: FlaskConical,
      canAccess: canManageLabOrders(),
    },
    {
      label: 'Categories',
      href: '/dashboard/lab/lab-item-categories',
      icon: Layers,
      canAccess: canManageLabOrders(),
    },
    {
      label: 'Lab Items',
      href: '/dashboard/lab/lab-items',
      icon: Package,
      canAccess: canManageLabOrders(),
    },
    {
      label: 'Orders',
      href: '/dashboard/lab/orders',
      icon: ShoppingCart,
      canAccess: canManageLabOrders(),
    },
  ]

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

export default memo(LabNav)
