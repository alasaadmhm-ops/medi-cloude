'use client'

import React from 'react'
import { Badge } from '@/components/ui/badge'
import moment from '@/lib/moment'

interface DiseaseCardProps {
  disease: {
    id: number
    name: string
    description: string
    icd_code: string
    endemic_flag: number
    created_at: string
    updated_at: string
    pivot: {
      patient_id: number
      disease_id: number
      from_date: string
      created_at: string
      updated_at: string
    }
  }
  index: number
}

export default function DiseaseCard({ disease, index }: DiseaseCardProps) {
  const formatDate = (dateString: string) => {
    return moment(dateString).format('MMM DD, YYYY')
  }

  const getDiseaseTypeColor = (name: string) => {
    const colors = [
      'bg-red-100 text-red-800',
      'bg-blue-100 text-blue-800',
      'bg-green-100 text-green-800',
      'bg-purple-100 text-purple-800',
      'bg-gray-100 text-gray-800'
    ]
    const index = name.length % colors.length
    return colors[index]
  }

  return (
    <div className="border rounded-lg p-4 hover:bg-gray-50">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h4 className="font-medium">{disease.name}</h4>
            <Badge className={getDiseaseTypeColor(disease.name)}>
              {disease.icd_code}
            </Badge>
            {disease.endemic_flag === 1 && (
              <Badge className="bg-red-100 text-red-800">
                Endemic
              </Badge>
            )}
          </div>
          
          {disease.description && (
            <p className="text-sm text-muted-foreground">
              {disease.description}
            </p>
          )}

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div>
              <strong>ICD Code:</strong> {disease.icd_code}
            </div>
            <div>
              <strong>From Date:</strong> {formatDate(disease.pivot.from_date)}
            </div>
            <div>
              <strong>Recorded:</strong> {formatDate(disease.created_at)}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
