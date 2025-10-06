'use client'

import React, { useState, useEffect } from 'react'
import { TrendingUp, Plus, Eye, Edit, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { usePageHeader } from '@/hooks/use-page-header'
import { inventoryTransactionsRepository, inventoryItemsRepository } from '@/lib/repositories'
import { InventoryTransaction, InventoryItem } from '@/types'
import { CreateTransactionDialog } from '@/components/inventory/CreateTransactionDialog'
import { ViewTransactionDialog } from '@/components/inventory/ViewTransactionDialog'
import { EditTransactionDialog } from '@/components/inventory/EditTransactionDialog'
import { useCurrency } from '@/hooks/use-currency'

export default function InventoryTransactionsPage() {
  usePageHeader(TrendingUp, 'Inventory Transactions')
  const { formatCurrency } = useCurrency()

  const [transactions, setTransactions] = useState<InventoryTransaction[]>([])
  const [items, setItems] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [selectedTransaction, setSelectedTransaction] = useState<InventoryTransaction | null>(null)

  const loadData = async () => {
    try {
      setLoading(true)
      const [transactionsData, itemsData] = await Promise.all([
        inventoryTransactionsRepository.getAllTransactions(),
        inventoryItemsRepository.getAllItems()
      ])
      
      setTransactions(transactionsData)
      setItems(itemsData)
    } catch (error: any) {
      toast.error('Failed to load transactions')
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleView = (transaction: InventoryTransaction) => {
    setSelectedTransaction(transaction)
    setViewDialogOpen(true)
  }

  const handleEdit = (transaction: InventoryTransaction) => {
    setSelectedTransaction(transaction)
    setEditDialogOpen(true)
  }

  const handleDelete = async (transaction: InventoryTransaction) => {
    if (!confirm('Are you sure you want to delete this transaction?')) return

    try {
      await inventoryTransactionsRepository.deleteTransaction(transaction.id)
      toast.success('Transaction deleted successfully')
      loadData()
    } catch (error: any) {
      toast.error('Failed to delete transaction')
      console.error('Error deleting transaction:', error)
    }
  }

  const handleCreateSuccess = () => {
    setCreateDialogOpen(false)
    loadData()
  }

  const handleEditSuccess = () => {
    setEditDialogOpen(false)
    setSelectedTransaction(null)
    loadData()
  }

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
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-96" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Inventory Transactions</h1>
          <p className="text-muted-foreground">
            Track all inventory movements and transactions
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Transaction
        </Button>
      </div>

      {transactions.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <TrendingUp className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Transactions</h3>
            <p className="text-muted-foreground text-center mb-4">
              Get started by creating your first inventory transaction.
            </p>
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Transaction
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {transactions.map((transaction) => (
            <Card key={transaction.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">
                      {transaction.item?.name || 'Unknown Item'}
                    </CardTitle>
                    <CardDescription className="text-sm">
                      {transaction.reference && `Ref: ${transaction.reference} • `}
                      {formatDate(transaction.transaction_date)}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getTransactionTypeColor(transaction.transaction_type)}>
                      {getTransactionTypeLabel(transaction.transaction_type)}
                    </Badge>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleView(transaction)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(transaction)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(transaction)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Quantity:</span>
                    <div className="font-medium">
                      {transaction.quantity > 0 ? '+' : ''}{transaction.quantity} {transaction.item?.unit?.symbol || ''}
                    </div>
                  </div>
                  {transaction.price && (
                    <div>
                      <span className="text-muted-foreground">Price:</span>
                      <div className="font-medium">{formatCurrency(transaction.price)}</div>
                    </div>
                  )}
                </div>
                
                {transaction.notes && (
                  <div className="text-sm text-muted-foreground">
                    {transaction.notes}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <CreateTransactionDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={handleCreateSuccess}
        items={items}
      />

      <ViewTransactionDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        transaction={selectedTransaction}
      />

      <EditTransactionDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        transaction={selectedTransaction}
        items={items}
        onSuccess={handleEditSuccess}
      />
    </div>
  )
}
