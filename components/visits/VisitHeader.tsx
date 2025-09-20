import React, { memo } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Visit } from '@/types/visits'
import { getAvailableStatusTransitions, getStatusColor, getStatusDisplayName } from '@/lib/utils/visit-utils'
import moment from '@/lib/moment'
import { Upload } from 'lucide-react'

interface VisitHeaderProps {
  visit: Visit
  onStatusChange: (newStatus: string) => void
  onUploadPatientDocuments: () => void
}

export const VisitHeader = memo(({ visit, onStatusChange, onUploadPatientDocuments }: VisitHeaderProps) => {
  const availableTransitions = getAvailableStatusTransitions(visit.status)

  const getButtonVariant = (status: string) => {
    switch (status) {
      case 'cancelled':
        return 'destructive'
      case 'completed':
        return 'default'
      case 'in_progress':
        return 'secondary'
      default:
        return 'outline'
    }
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Visit #{visit.id}</h1>
          <p className="text-gray-600 mt-1">
            {moment(visit.created_at).format('MMMM D, YYYY [at] h:mm A')}
          </p>
        </div>
        <Badge className={getStatusColor(visit.status)}>
          {getStatusDisplayName(visit.status).toUpperCase()}
        </Badge>
      </div>
      <div className='flex justify-between items-center'>
        <div>
          {availableTransitions.length > 0 && (
            <div className="flex gap-2">
              {availableTransitions.map((status) => (
                <Button
                  key={status}
                  variant={getButtonVariant(status)}
                  size="sm"
                  onClick={() => onStatusChange(status)}
                >
                  {getStatusDisplayName(status)}
                </Button>
              ))}
            </div>
          )}
        </div>
          <Button
            onClick={onUploadPatientDocuments}
            className="flex items-center gap-2"
          >
            <Upload className="h-4 w-4" />
            Upload Patient Document
          </Button>
      </div>
    </>
  )
})

VisitHeader.displayName = 'VisitHeader'
