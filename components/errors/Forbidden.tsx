'use client'

import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'

export default function Forbidden() {
  const router = useRouter()

  const handleGoBack = () => {
    router.back()
  }

  return (
    <div className="flex items-center justify-center flex-1 py-12">
      <div className="max-w-md mx-auto text-center">
        <h1 className="text-2xl font-bold text-red-600">Access Denied</h1>
        <p className="mt-2 text-muted-foreground">
          You don't have permission to access this page.
        </p>
        <Button variant="outline" className="mt-4" onClick={handleGoBack}>
          Go Back
        </Button>
      </div>
    </div>
  )
}
