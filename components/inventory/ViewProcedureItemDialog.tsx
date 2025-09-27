'use client'

import React from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { ProcedureItem } from '@/types'

interface ViewProcedureItemDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  procedureItem: ProcedureItem | null
}

export function ViewProcedureItemDialog({ open, onOpenChange, procedureItem }: ViewProcedureItemDialogProps) {
  if (!procedureItem) return null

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
          <DialogTitle>Procedure Item Details</DialogTitle>
          <DialogDescription>
            View details for procedure item link #{procedureItem.id}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">{procedureItem.item?.name || 'Unknown Item'}</h3>
            <Badge variant="outline">
              {procedureItem.item?.type === 'medical' ? 'Medical' : 'Non-Medical'}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Procedure ID</label>
                <p className="text-sm">{procedureItem.procedure_id}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-muted-foreground">Item Code</label>
                <p className="text-sm">{procedureItem.item?.code || 'N/A'}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Quantity</label>
                <p className="text-sm">
                  {procedureItem.quantity} {procedureItem.item?.unit?.symbol || ''}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Created Date</label>
                <p className="text-sm">{formatDate(procedureItem.created_at)}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Item Category</label>
                <p className="text-sm">{procedureItem.item?.category?.name || 'N/A'}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Item Type</label>
                <p className="text-sm">
                  {procedureItem.item?.type === 'medical' ? 'Medical' : 'Non-Medical'}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Current Stock</label>
                <p className="text-sm">
                  {procedureItem.item?.current_quantity || 0} {procedureItem.item?.unit?.symbol || ''}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Stock Limit</label>
                <p className="text-sm">
                  {procedureItem.item?.limit || 0} {procedureItem.item?.unit?.symbol || ''}
                </p>
              </div>
            </div>
          </div>

          {procedureItem.item?.description && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">Item Description</label>
              <p className="text-sm mt-1 p-3 bg-muted rounded-lg">{procedureItem.item.description}</p>
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-muted-foreground">Last Updated</label>
            <p className="text-sm">{formatDate(procedureItem.updated_at)}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
