'use client'

import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { RefreshCw } from 'lucide-react'
import moment from '@/lib/moment'

interface MedicalRecordCardProps {
  title: string
  description: string
  icon: React.ReactNode
  items: any[] | undefined
  emptyMessage: string
  emptyIcon: React.ReactNode
  onRefresh?: () => void
  children: (item: any, index: number) => React.ReactNode
}

export default function MedicalRecordCard({
  title,
  description,
  icon,
  items,
  emptyMessage,
  emptyIcon,
  onRefresh,
  children
}: MedicalRecordCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center">
              {icon}
              {title}
            </CardTitle>
            <CardDescription>
              {description}
            </CardDescription>
          </div>
          {onRefresh && (
            <Button variant="outline" size="sm" onClick={onRefresh}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {!items || items.length === 0 ? (
          <div className="text-center py-8">
            {emptyIcon}
            <h3 className="text-lg font-medium">No {title}</h3>
            <p className="text-muted-foreground">{emptyMessage}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item, index) => (
              <div key={item.id ? `${item.id}-${index}` : `item-${index}`}>
                {children(item, index)}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
