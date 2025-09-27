'use client'

import { useEffect } from 'react'
import { useHeader } from '@/providers/HeaderProvider'

/**
 * Hook to set the page header icon and title
 * 
 * @param icon - A React component (usually from lucide-react) to display as the header icon
 * @param title - The text to display as the header title
 * 
 * @example
 * ```tsx
 * import { usePageHeader } from '@/hooks/use-page-header'
 * import { Users } from 'lucide-react'
 * 
 * export default function MyPage() {
 *   usePageHeader(Users, 'User Management')
 *   
 *   return <div>My page content</div>
 * }
 * ```
 */
export function usePageHeader(icon: React.ElementType, title: string) {
  const { setHeader } = useHeader()
  
  useEffect(() => {
    setHeader(icon, title)
  }, [icon, title, setHeader])
}
