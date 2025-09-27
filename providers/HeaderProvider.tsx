'use client'

import React, { createContext, useContext, useState, ReactElement } from 'react'

/**
 * Header Provider for managing dynamic page headers
 * 
 * Usage in pages:
 * 1. Import the usePageHeader hook: import { usePageHeader } from '@/hooks/use-page-header'
 * 2. Import an icon from lucide-react: import { Users } from 'lucide-react'
 * 3. Call the hook in your component: usePageHeader(Users, 'Your Page Title')
 * 
 * The header will automatically update when the component mounts.
 */

interface HeaderContextType {
  icon: React.ElementType
  title: string
  setHeader: (icon: React.ElementType, title: string) => void
}

const HeaderContext = createContext<HeaderContextType | undefined>(undefined)

export function HeaderProvider({ children }: { children: React.ReactNode }) {
  const [icon, setIcon] = useState<React.ElementType>(() => {
    // Default icon based on pathname
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '/dashboard'
    const slug = pathname.split('/').filter(Boolean).pop() ?? 'dashboard'
    
    // Import default icons
    const { Home, Users, Calendar, UserCheck, Database, Lock, FlaskConical, FileText } = require('lucide-react')
    
    switch (slug) {
      case 'patients':
      case 'doctors':
      case 'users':
        return Users
      case 'my-leaves':
        return Calendar
      case 'hr':
        return UserCheck
      case 'data':
        return Database
      case 'security':
        return Lock
      case 'lab':
        return FlaskConical
      case 'treatment-plans':
        return FileText
      default:
        return Home
    }
  })
  
  const [title, setTitle] = useState(() => {
    // Default title based on pathname
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '/dashboard'
    const slug = pathname.split('/').filter(Boolean).pop() ?? 'dashboard'
    return slug.charAt(0).toUpperCase() + slug.slice(1)
  })

  const setHeader = (newIcon: React.ElementType, newTitle: string) => {
    setIcon(() => newIcon)
    setTitle(newTitle)
  }

  return (
    <HeaderContext.Provider value={{ icon, title, setHeader }}>
      {children}
    </HeaderContext.Provider>
  )
}

export function useHeader() {
  const context = useContext(HeaderContext)
  if (context === undefined) {
    throw new Error('useHeader must be used within a HeaderProvider')
  }
  return context
}
