'use client'

import React from 'react'
import { Badge } from '@/components/ui/badge'
import moment from '@/lib/moment'

interface SensitivityCardProps {
  sensitivity: {
    id: number
    name: string
    description: string
    sensitivity_type_id: number
    created_at: string
    updated_at: string
    pivot: {
      patient_id: number
      sensitivity_id: number
      from_date: string
      created_at: string
      updated_at: string
    }
  }
  index: number
}

export default function SensitivityCard({ sensitivity, index }: SensitivityCardProps) {
  const formatDate = (dateString: string) => {
    return moment(dateString).format('MMM DD, YYYY')
  }

  const getSensitivityTypeColor = (name: string) => {
    const colors = [
      'bg-red-100 text-red-800',
      'bg-orange-100 text-orange-800',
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
            <h4 className="font-medium">{sensitivity.name}</h4>
            <Badge className={getSensitivityTypeColor(sensitivity.name)}>
              Sensitivity
            </Badge>
          </div>
          
          {sensitivity.description && (
            <p className="text-sm text-muted-foreground">
              {sensitivity.description}
            </p>
          )}

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div>
              <strong>From Date:</strong> {formatDate(sensitivity.pivot.from_date)}
            </div>
            <div>
              <strong>Recorded:</strong> {formatDate(sensitivity.created_at)}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
