'use client'

import React, { useState } from 'react'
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
import { InventoryItem } from '@/types'

interface CreateTransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  items: InventoryItem[]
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

export function CreateTransactionDialog({ open, onOpenChange, onSuccess, items }: CreateTransactionDialogProps) {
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
    defaultValues: {
      transaction_date: new Date().toISOString().slice(0, 16),
    },
  })

  const transactionType = watch('transaction_type')

  const onSubmit = async (data: FormData) => {
    try {
      setLoading(true)
      
      // Convert transaction_date to ISO string
      const transactionData = {
        ...data,
        transaction_date: new Date(data.transaction_date).toISOString(),
      }

      // Use specific transaction type methods
      switch (data.transaction_type) {
        case 'purchase':
          await inventoryTransactionsRepository.createPurchaseTransaction(transactionData)
          break
        case 'usage':
          await inventoryTransactionsRepository.createUsageTransaction(transactionData)
          break
        case 'adjustment':
          await inventoryTransactionsRepository.createAdjustmentTransaction(transactionData)
          break
        case 'supply':
          await inventoryTransactionsRepository.createSupplyTransaction(transactionData)
          break
        default:
          await inventoryTransactionsRepository.createTransaction(transactionData)
      }
      
      toast.success('Transaction created successfully')
      reset()
      onSuccess()
    } catch (error: any) {
      toast.error('Failed to create transaction')
      console.error('Error creating transaction:', error)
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

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Transaction</DialogTitle>
          <DialogDescription>
            Record a new inventory transaction to track stock movements.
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
              {loading ? 'Creating...' : 'Create Transaction'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
