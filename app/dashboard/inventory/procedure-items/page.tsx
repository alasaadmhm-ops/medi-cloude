'use client'

import React, { useState, useEffect } from 'react'
import { Link as LinkIcon, Plus, Eye, Edit, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { usePageHeader } from '@/hooks/use-page-header'
import { procedureItemsRepository, inventoryItemsRepository } from '@/lib/repositories'
import { ProcedureItem, InventoryItem } from '@/types'
import { CreateProcedureItemDialog } from '@/components/inventory/CreateProcedureItemDialog'
import { ViewProcedureItemDialog } from '@/components/inventory/ViewProcedureItemDialog'
import { EditProcedureItemDialog } from '@/components/inventory/EditProcedureItemDialog'

export default function ProcedureItemsPage() {
  usePageHeader(LinkIcon, 'Procedure Items')

  const [procedureItems, setProcedureItems] = useState<ProcedureItem[]>([])
  const [items, setItems] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [selectedProcedureItem, setSelectedProcedureItem] = useState<ProcedureItem | null>(null)

  const loadData = async () => {
    try {
      setLoading(true)
      const [procedureItemsData, itemsData] = await Promise.all([
        procedureItemsRepository.getAllProcedureItems(),
        inventoryItemsRepository.getAllItems()
      ])
      
      setProcedureItems(procedureItemsData)
      setItems(itemsData)
    } catch (error: any) {
      toast.error('Failed to load procedure items')
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleView = (procedureItem: ProcedureItem) => {
    setSelectedProcedureItem(procedureItem)
    setViewDialogOpen(true)
  }

  const handleEdit = (procedureItem: ProcedureItem) => {
    setSelectedProcedureItem(procedureItem)
    setEditDialogOpen(true)
  }

  const handleDelete = async (procedureItem: ProcedureItem) => {
    if (!confirm('Are you sure you want to delete this procedure item link?')) return

    try {
      await procedureItemsRepository.deleteProcedureItem(procedureItem.id)
      toast.success('Procedure item link deleted successfully')
      loadData()
    } catch (error: any) {
      toast.error('Failed to delete procedure item link')
      console.error('Error deleting procedure item:', error)
    }
  }

  const handleCreateSuccess = () => {
    setCreateDialogOpen(false)
    loadData()
  }

  const handleEditSuccess = () => {
    setEditDialogOpen(false)
    setSelectedProcedureItem(null)
    loadData()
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
          <h1 className="text-2xl font-semibold tracking-tight">Procedure Items</h1>
          <p className="text-muted-foreground">
            Link inventory items to medical procedures
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Link Item
        </Button>
      </div>

      {procedureItems.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <LinkIcon className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Procedure Items</h3>
            <p className="text-muted-foreground text-center mb-4">
              Get started by linking your first inventory item to a procedure.
            </p>
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Link Item
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {procedureItems.map((procedureItem) => (
            <Card key={procedureItem.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">
                      {procedureItem.item?.name || 'Unknown Item'}
                    </CardTitle>
                    <CardDescription className="text-sm">
                      Procedure ID: {procedureItem.procedure_id} • 
                      Quantity: {procedureItem.quantity} {procedureItem.item?.unit?.symbol || ''} • 
                      {formatDate(procedureItem.created_at)}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      {procedureItem.item?.type === 'medical' ? 'Medical' : 'Non-Medical'}
                    </Badge>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleView(procedureItem)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(procedureItem)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(procedureItem)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Item Code:</span>
                    <div className="font-medium">{procedureItem.item?.code || 'N/A'}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Category:</span>
                    <div className="font-medium">{procedureItem.item?.category?.name || 'N/A'}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <CreateProcedureItemDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={handleCreateSuccess}
        items={items}
      />

      <ViewProcedureItemDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        procedureItem={selectedProcedureItem}
      />

      <EditProcedureItemDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        procedureItem={selectedProcedureItem}
        items={items}
        onSuccess={handleEditSuccess}
      />
    </div>
  )
}
