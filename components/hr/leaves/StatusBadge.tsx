import { Badge } from '@/components/ui/badge'
import React from 'react'
import PendingBadge from './PendingBadge'
import ApprovedBadge from './ApprovedBadge'
import RejectedBadge from './RejectedBadge'

const StatusBadge = React.memo(function StatusBadge({ status }: { status: string }) {
    switch (status) {
        case 'pending':
          return (
            <PendingBadge />
          )
        case 'approved':
          return (
            <ApprovedBadge />
          )
        case 'rejected':
          return (
            <RejectedBadge />
          )
        default:
          return <Badge variant="outline">{status}</Badge>
      }
})

export default StatusBadge
