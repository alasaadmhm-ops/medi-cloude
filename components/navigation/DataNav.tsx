'use client'

import React, { memo } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { Database, Building2, Stethoscope, Pill, Shield, Scissors, Brain, AlertTriangle, Heart, FileText, FileImage, Users, Settings, Activity } from 'lucide-react'
import clsx from 'clsx'
import { Button } from '@/components/ui/button'

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
}

const navigationItems: NavItem[] = [
  {
    label: 'Clinics',
    href: '/dashboard/data/clinics',
    icon: Building2,
  },
  {
    label: 'Diseases',
    href: '/dashboard/data/diseases',
    icon: Stethoscope,
  },
  {
    label: 'Medicines',
    href: '/dashboard/data/medicines',
    icon: Pill,
  },
  {
    label: 'Insurance',
    href: '/dashboard/data/insurance-companies',
    icon: Shield,
  },
  {
    label: 'Surgeries',
    href: '/dashboard/data/surgeries',
    icon: Scissors,
  },
  {
    label: 'Specialties',
    href: '/dashboard/data/medical-specialties',
    icon: Brain,
  },
  {
    label: 'Sensitivity Types',
    href: '/dashboard/data/sensitivity-types',
    icon: AlertTriangle,
  },
  {
    label: 'Sensitivities',
    href: '/dashboard/data/sensitivities',
    icon: Heart,
  },
  {
    label: 'Document Types',
    href: '/dashboard/data/document-types',
    icon: FileText,
  },
  // {
  //   label: 'Documents',
  //   href: '/dashboard/data/documents',
  //   icon: FileImage,
  // },
  {
    label: 'Referrals',
    href: '/dashboard/data/referrals',
    icon: Users,
  },
  {
    label: 'Procedure Types',
    href: '/dashboard/data/procedure-types',
    icon: Scissors,
  },
  {
    label: 'Procedures',
    href: '/dashboard/data/procedures',
    icon: Activity,
  },
]

interface DataNavProps {
  isMobile?: boolean
}

function DataNav() {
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

// Memoize the component to prevent unnecessary re-renders due to pathname changes
export default memo(DataNav)
