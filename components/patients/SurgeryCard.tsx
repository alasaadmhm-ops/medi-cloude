'use client'

import React from 'react'
import { Badge } from '@/components/ui/badge'
import { Activity } from 'lucide-react'
import moment from '@/lib/moment'

interface SurgeryCardProps {
  surgery: {
    id: number
    name: string
    description: string
    created_at: string
    updated_at: string
    pivot: {
      patient_id: number
      surgery_id: number
      from_date: string
      created_at: string
      updated_at: string
    }
  }
  index: number
}

export default function SurgeryCard({ surgery, index }: SurgeryCardProps) {
  const formatDate = (dateString: string) => {
    return moment(dateString).format('MMM DD, YYYY')
  }

  const getSurgeryTypeColor = (name: string) => {
    const colors = [
      'bg-red-100 text-red-800',
      'bg-blue-100 text-blue-800',
      'bg-green-100 text-green-800',
      'bg-purple-100 text-purple-800',
      'bg-yellow-100 text-yellow-800',
      'bg-pink-100 text-pink-800'
    ]
    const index = name.length % colors.length
    return colors[index]
  }

  return (
    <div className="border rounded-lg p-4 hover:bg-gray-50">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h4 className="font-medium">{surgery.name}</h4>
            <Badge className={getSurgeryTypeColor(surgery.name)}>
              Surgery
            </Badge>
          </div>
          
          {surgery.description && (
            <p className="text-sm text-muted-foreground">
              {surgery.description}
            </p>
          )}

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div>
              <strong>From Date:</strong> {formatDate(surgery.pivot.from_date)}
            </div>
            <div>
              <strong>Recorded:</strong> {formatDate(surgery.created_at)}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
