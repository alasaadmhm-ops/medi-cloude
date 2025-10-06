'use client'

import React from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { InventoryTransaction } from '@/types'
import { useCurrency } from '@/hooks/use-currency'

interface ViewTransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  transaction: InventoryTransaction | null
}

export function ViewTransactionDialog({ open, onOpenChange, transaction }: ViewTransactionDialogProps) {
  const { formatCurrency } = useCurrency()
  
  if (!transaction) return null

  const getTransactionTypeColor = (type: string) => {
    switch (type) {
      case 'purchase':
        return 'bg-green-100 text-green-800'
      case 'usage':
        return 'bg-blue-100 text-blue-800'
      case 'adjustment':
        return 'bg-yellow-100 text-yellow-800'
      case 'supply':
        return 'bg-purple-100 text-purple-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getTransactionTypeLabel = (type: string) => {
    switch (type) {
      case 'purchase':
        return 'Purchase'
      case 'usage':
        return 'Usage'
      case 'adjustment':
        return 'Adjustment'
      case 'supply':
        return 'Supply'
      default:
        return type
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
          <DialogTitle>Transaction Details</DialogTitle>
          <DialogDescription>
            View details for transaction #{transaction.id}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">{transaction.item?.name || 'Unknown Item'}</h3>
            <Badge className={getTransactionTypeColor(transaction.transaction_type)}>
              {getTransactionTypeLabel(transaction.transaction_type)}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Item Code</label>
                <p className="text-sm">{transaction.item?.code || 'N/A'}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-muted-foreground">Quantity</label>
                <p className="text-sm">
                  {transaction.quantity > 0 ? '+' : ''}{transaction.quantity} {transaction.item?.unit?.symbol || ''}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Transaction Date</label>
                <p className="text-sm">{formatDate(transaction.transaction_date)}</p>
              </div>

              {transaction.reference && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Reference</label>
                  <p className="text-sm">{transaction.reference}</p>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {transaction.price && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Price</label>
                  <p className="text-sm">{formatCurrency(transaction.price)}</p>
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-muted-foreground">Item Category</label>
                <p className="text-sm">{transaction.item?.category?.name || 'N/A'}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Item Type</label>
                <p className="text-sm">
                  {transaction.item?.type === 'medical' ? 'Medical' : 'Non-Medical'}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Created</label>
                <p className="text-sm">{formatDate(transaction.created_at)}</p>
              </div>
            </div>
          </div>

          {transaction.notes && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">Notes</label>
              <p className="text-sm mt-1 p-3 bg-muted rounded-lg">{transaction.notes}</p>
            </div>
          )}

          {transaction.procedure_item_id && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">Procedure Item ID</label>
              <p className="text-sm">{transaction.procedure_item_id}</p>
            </div>
          )}

          {transaction.supply_request_id && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">Supply Request ID</label>
              <p className="text-sm">{transaction.supply_request_id}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
