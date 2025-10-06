'use client'

import React from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Clock, Check, Truck, X } from 'lucide-react'
import { SupplyRequest } from '@/types'
import { useCurrency } from '@/hooks/use-currency'

interface ViewSupplyRequestDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  request: SupplyRequest | null
}

export function ViewSupplyRequestDialog({ open, onOpenChange, request }: ViewSupplyRequestDialogProps) {
  const { formatCurrency } = useCurrency()
  
  if (!request) return null

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'approved':
        return 'bg-blue-100 text-blue-800'
      case 'delivered':
        return 'bg-green-100 text-green-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      case 'cancelled':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4" />
      case 'approved':
        return <Check className="h-4 w-4" />
      case 'delivered':
        return <Truck className="h-4 w-4" />
      case 'rejected':
        return <X className="h-4 w-4" />
      case 'cancelled':
        return <X className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Supply Request Details</DialogTitle>
          <DialogDescription>
            View details for supply request #{request.id}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">{request.item?.name || 'Unknown Item'}</h3>
            <Badge className={getStatusColor(request.status)}>
              <div className="flex items-center gap-1">
                {getStatusIcon(request.status)}
                {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
              </div>
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Item Code</label>
                <p className="text-sm">{request.item?.code || 'N/A'}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-muted-foreground">Quantity Requested</label>
                <p className="text-sm">
                  {request.quantity} {request.item?.unit?.symbol || ''}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Request Type</label>
                <p className="text-sm">
                  {request.type === 'manual' ? 'Manual' : 'Automatic'}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Created Date</label>
                <p className="text-sm">{formatDate(request.created_at)}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Item Category</label>
                <p className="text-sm">{request.item?.category?.name || 'N/A'}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Item Type</label>
                <p className="text-sm">
                  {request.item?.type === 'medical' ? 'Medical' : 'Non-Medical'}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Current Stock</label>
                <p className="text-sm">
                  {request.item?.current_quantity || 0} {request.item?.unit?.symbol || ''}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Stock Limit</label>
                <p className="text-sm">
                  {request.item?.limit || 0} {request.item?.unit?.symbol || ''}
                </p>
              </div>
            </div>
          </div>

          {request.notes && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">Notes</label>
              <p className="text-sm mt-1 p-3 bg-muted rounded-lg">{request.notes}</p>
            </div>
          )}

          {request.reason && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">Reason</label>
              <p className="text-sm mt-1 p-3 bg-muted rounded-lg">{request.reason}</p>
            </div>
          )}

          {request.price && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">Price</label>
              <p className="text-sm">{formatCurrency(request.price)}</p>
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-muted-foreground">Last Updated</label>
            <p className="text-sm">{formatDate(request.updated_at)}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
