'use client'

import React, { memo } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { Database, Building2, Stethoscope, Pill, Shield, Scissors, Brain, AlertTriangle, Heart, FileText, FileImage, Users, Settings, Activity } from 'lucide-react'
import clsx from 'clsx'
import { Button } from '@/components/ui/button'
import { useRolePermissions } from '@/hooks/use-role-permissions'

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
  canAccess?: boolean
}


interface DataNavProps {
  isMobile?: boolean
}

function DataNav() {
  const pathname = usePathname()

  const { canAccessBackofficeDocumentTypes, canAccessBackofficeSensitivities, canAccessBackofficeSpecialties, canAccessBackofficeSurgeries, canAccessBackofficeInsurance, canAccessBackofficeClinics, canAccessBackofficeDiseases, canAccessBackofficeMedicines, canAccessBackofficeProcedures } = useRolePermissions()

  const navigationItems: NavItem[] = [
    {
      label: 'Clinics',
      href: '/dashboard/data/clinics',
      icon: Building2,
      canAccess: canAccessBackofficeClinics(),
    },
    {
      label: 'Diseases',
      href: '/dashboard/data/diseases',
      icon: Stethoscope,
      canAccess: canAccessBackofficeDiseases(),
    },
    {
      label: 'Medicines',
      href: '/dashboard/data/medicines',
      icon: Pill,
      canAccess: canAccessBackofficeMedicines(),
    },
    {
      label: 'Insurance',
      href: '/dashboard/data/insurance-companies',
      icon: Shield,
      canAccess: canAccessBackofficeInsurance(),
    },
    {
      label: 'Surgeries',
      href: '/dashboard/data/surgeries',
      icon: Scissors,
      canAccess: canAccessBackofficeSurgeries(),
    },
    {
      label: 'Specialties',
      href: '/dashboard/data/medical-specialties',
      icon: Brain,
      canAccess: canAccessBackofficeSpecialties(),
    },
    {
      label: 'Sensitivity Types',
      href: '/dashboard/data/sensitivity-types',
      icon: AlertTriangle,
      canAccess: canAccessBackofficeSensitivities(),
    },
    {
      label: 'Allergies',
      href: '/dashboard/data/sensitivities',
      icon: Heart,
      canAccess: canAccessBackofficeSensitivities(),
    },
    {
      label: 'Document Types',
      href: '/dashboard/data/document-types',
      icon: FileText,
      canAccess: canAccessBackofficeDocumentTypes(),
    },
    // {
    //   label: 'Documents',
    //   href: '/dashboard/data/documents',
    //   icon: FileImage,
    // },
    {
      label: 'Referrals',
      href: '/dashboard/data/referrals',
      icon: Users
    },
    {
      label: 'Procedure Types',
      href: '/dashboard/data/procedure-types',
      icon: Scissors,
      canAccess: canAccessBackofficeProcedures(),
    },
    {
      label: 'Procedures',
      href: '/dashboard/data/procedures',
      icon: Activity,
      canAccess: canAccessBackofficeProcedures(),
    },
  ]

  return (
    <nav className="flex flex-col gap-1 p-2">
      {navigationItems.map((item) => {
        const isActive = pathname === item.href
        const Icon = item.icon

        return (
          <Link key={item.href} href={item.href} prefetch>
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

export default memo(DataNav)
