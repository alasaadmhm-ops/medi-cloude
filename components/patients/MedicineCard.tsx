'use client'

import React from 'react'
import { Badge } from '@/components/ui/badge'
import moment from '@/lib/moment'

interface MedicineCardProps {
  medicine: {
    id: number
    name: string
    brand: string
    description: string
    strength: string
    created_at: string
    updated_at: string
    pivot: {
      patient_id: number
      medicine_id: number
      from_date: string
      created_at: string
      updated_at: string
    }
  }
  index: number
}

export default function MedicineCard({ medicine, index }: MedicineCardProps) {
  const formatDate = (dateString: string) => {
    return moment(dateString).format('MMM DD, YYYY')
  }

  const getMedicineTypeColor = (name: string) => {
    const colors = [
      'bg-blue-100 text-blue-800',
      'bg-green-100 text-green-800',
      'bg-purple-100 text-purple-800',
      'bg-orange-100 text-orange-800',
      'bg-teal-100 text-teal-800'
    ]
    const index = name.length % colors.length
    return colors[index]
  }

  return (
    <div className="border rounded-lg p-4 hover:bg-gray-50">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h4 className="font-medium">{medicine.name}</h4>
            <Badge className={getMedicineTypeColor(medicine.name)}>
              {medicine.brand}
            </Badge>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <strong>Brand:</strong> {medicine.brand}
            </div>
            <div>
              <strong>Strength:</strong> {medicine.strength}
            </div>
            {medicine.description && (
              <div className="md:col-span-2">
                <strong>Description:</strong> {medicine.description}
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div>
              <strong>From Date:</strong> {formatDate(medicine.pivot.from_date)}
            </div>
            <div>
              <strong>Recorded:</strong> {formatDate(medicine.created_at)}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
