import React, { memo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { UserIcon, StethoscopeIcon } from 'lucide-react'
import { Visit } from '@/types/visits'
import { getStatusColor, getStatusDisplayName } from '@/lib/utils/visit-utils'
import moment from '@/lib/moment'

interface VisitOverviewProps {
  visit: Visit
}

export const VisitNotes = memo(({ visit }: VisitOverviewProps) => {
  return (
    <div>
      {/* Visit Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Visit Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <p className="text-sm font-medium text-gray-600">Notes</p>
            <p className="text-sm text-gray-900">{visit.notes || 'No notes'}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
})

VisitNotes.displayName = 'VisitOverview'
