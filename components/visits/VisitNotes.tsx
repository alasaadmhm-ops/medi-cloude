import React, { memo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Visit } from '@/types/visits'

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

VisitNotes.displayName = 'VisitNotes'
