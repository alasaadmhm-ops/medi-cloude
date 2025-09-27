'use client'

import React, { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { inventoryTransactionsRepository } from '@/lib/repositories'
import { InventoryTransaction, InventoryItem } from '@/types'

interface EditTransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  transaction: InventoryTransaction | null
  items: InventoryItem[]
  onSuccess: () => void
}

const schema = yup.object({
  transaction_type: yup.string().oneOf(['purchase', 'usage', 'adjustment', 'supply']).required('Transaction type is required'),
  item_id: yup.number().required('Item is required'),
  quantity: yup.number().required('Quantity is required'),
  transaction_date: yup.string().required('Transaction date is required'),
  reference: yup.string().optional(),
  price: yup.number().optional(),
  notes: yup.string().optional(),
})

type FormData = yup.InferType<typeof schema>

export function EditTransactionDialog({ open, onOpenChange, transaction, items, onSuccess }: EditTransactionDialogProps) {
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<FormData>({
    resolver: yupResolver(schema as any),
  })

  useEffect(() => {
    if (transaction) {
      reset({
        transaction_type: transaction.transaction_type,
        item_id: transaction.item_id,
        quantity: transaction.quantity,
        transaction_date: new Date(transaction.transaction_date).toISOString().slice(0, 16),
        reference: transaction.reference || '',
        price: transaction.price || undefined,
        notes: transaction.notes || '',
      })
    }
  }, [transaction, reset])

  const transactionType = watch('transaction_type')

  const onSubmit = async (data: FormData) => {
    if (!transaction) return

    try {
      setLoading(true)
      
      // Convert transaction_date to ISO string
      const transactionData = {
        ...data,
        transaction_date: new Date(data.transaction_date).toISOString(),
      }

      await inventoryTransactionsRepository.updateTransaction(transaction.id, transactionData)
      toast.success('Transaction updated successfully')
      onSuccess()
    } catch (error: any) {
      toast.error('Failed to update transaction')
      console.error('Error updating transaction:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      reset()
    }
    onOpenChange(open)
  }

  if (!transaction) return null

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Transaction</DialogTitle>
          <DialogDescription>
            Update transaction details for "{transaction.item?.name || 'Unknown Item'}".
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="transaction_type">Transaction Type *</Label>
              <Select
                value={watch('transaction_type')}
                onValueChange={(value) => setValue('transaction_type', value as any)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select transaction type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="purchase">Purchase</SelectItem>
                  <SelectItem value="usage">Usage</SelectItem>
                  <SelectItem value="adjustment">Adjustment</SelectItem>
                  <SelectItem value="supply">Supply</SelectItem>
                </SelectContent>
              </Select>
              {errors.transaction_type && <p className="text-sm text-red-500">{errors.transaction_type.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="item_id">Item *</Label>
              <Select
                value={watch('item_id')?.toString()}
                onValueChange={(value) => setValue('item_id', parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select item" />
                </SelectTrigger>
                <SelectContent>
                  {items.map((item) => (
                    <SelectItem key={item.id} value={item.id.toString()}>
                      {item.name} ({item.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.item_id && <p className="text-sm text-red-500">{errors.item_id.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity *</Label>
              <Input
                id="quantity"
                type="number"
                {...register('quantity', { valueAsNumber: true })}
                placeholder="Enter quantity"
              />
              {errors.quantity && <p className="text-sm text-red-500">{errors.quantity.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="transaction_date">Transaction Date *</Label>
              <Input
                id="transaction_date"
                type="datetime-local"
                {...register('transaction_date')}
              />
              {errors.transaction_date && <p className="text-sm text-red-500">{errors.transaction_date.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="reference">Reference</Label>
              <Input
                id="reference"
                {...register('reference')}
                placeholder="Enter reference (e.g., PO-2025-001)"
              />
              {errors.reference && <p className="text-sm text-red-500">{errors.reference.message}</p>}
            </div>

            {(transactionType === 'purchase' || transactionType === 'supply') && (
              <div className="space-y-2">
                <Label htmlFor="price">Price</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  {...register('price', { valueAsNumber: true })}
                  placeholder="Enter price"
                />
                {errors.price && <p className="text-sm text-red-500">{errors.price.message}</p>}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              {...register('notes')}
              placeholder="Enter transaction notes"
              rows={3}
            />
            {errors.notes && <p className="text-sm text-red-500">{errors.notes.message}</p>}
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Updating...' : 'Update Transaction'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
