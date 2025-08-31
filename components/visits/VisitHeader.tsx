import React, { memo } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DialogTrigger } from '@/components/ui/dialog'
import { EditIcon } from 'lucide-react'
import { Visit } from '@/types/visits'
import { canUpdateStatus, getStatusColor, getStatusDisplayName } from '@/lib/utils/visit-utils'
import moment from '@/lib/moment'

interface VisitHeaderProps {
  visit: Visit
  onUpdateStatus: () => void
}

export const VisitHeader = memo(({ visit, onUpdateStatus }: VisitHeaderProps) => {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-3xl font-bold">Visit #{visit.id}</h1>
        <p className="text-gray-600 mt-1">
          {moment(visit.created_at).format('MMMM D, YYYY [at] h:mm A')}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <Badge className={getStatusColor(visit.status)}>
          {getStatusDisplayName(visit.status).toUpperCase()}
        </Badge>
        {canUpdateStatus(visit.status) && (
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" onClick={onUpdateStatus}>
              <EditIcon className="h-4 w-4 mr-2" />
              Update Status
            </Button>
          </DialogTrigger>
        )}
      </div>
    </div>
  )
})

VisitHeader.displayName = 'VisitHeader'
