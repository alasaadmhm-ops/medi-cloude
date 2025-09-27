'use client'

import React, { useState, useEffect } from 'react'
import { Package, Plus, Copy, ToggleLeft, ToggleRight, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { usePageHeader } from '@/hooks/use-page-header'
import { 
  inventoryItemsRepository, 
  unitsRepository, 
  itemCategoriesRepository 
} from '@/lib/repositories'
import { InventoryItem, Unit, ItemCategory } from '@/types'
import { CreateItemDialog } from '@/components/inventory/CreateItemDialog'
import { DuplicateItemDialog } from '@/components/inventory/DuplicateItemDialog'
import { UpdateQuantityDialog } from '@/components/inventory/UpdateQuantityDialog'
import { useLocale } from 'next-intl'

export default function InventoryItemsPage() {
  usePageHeader(Package, 'Inventory Items')

  const [medicalItems, setMedicalItems] = useState<InventoryItem[]>([])
  const [nonMedicalItems, setNonMedicalItems] = useState<InventoryItem[]>([])
  const [units, setUnits] = useState<Unit[]>([])
  const [categories, setCategories] = useState<ItemCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('medical')
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false)
  const [quantityDialogOpen, setQuantityDialogOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null)

  const loadData = async () => {
    try {
      setLoading(true)
      const [medicalData, nonMedicalData, unitsData, categoriesData] = await Promise.all([
        inventoryItemsRepository.getMedicalItems(),
        inventoryItemsRepository.getNonMedicalItems(),
        unitsRepository.getAllUnits(),
        itemCategoriesRepository.getAllItemCategories()
      ])
      
      setMedicalItems(medicalData)
      setNonMedicalItems(nonMedicalData)
      setUnits(unitsData)
      setCategories(categoriesData)
    } catch (error: any) {
      toast.error('Failed to load inventory items')
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleToggleStatus = async (item: InventoryItem) => {
    try {
      await inventoryItemsRepository.toggleItemStatus(item.id)
      toast.success(`Item ${item.is_active ? 'deactivated' : 'activated'} successfully`)
      loadData()
    } catch (error: any) {
      toast.error('Failed to toggle item status')
      console.error('Error toggling status:', error)
    }
  }

  const handleDuplicate = (item: InventoryItem) => {
    setSelectedItem(item)
    setDuplicateDialogOpen(true)
  }

  const handleUpdateQuantity = (item: InventoryItem) => {
    setSelectedItem(item)
    setQuantityDialogOpen(true)
  }

  const handleCreateSuccess = () => {
    setCreateDialogOpen(false)
    loadData()
  }

  const handleDuplicateSuccess = () => {
    setDuplicateDialogOpen(false)
    setSelectedItem(null)
    loadData()
  }

  const handleQuantityUpdateSuccess = () => {
    setQuantityDialogOpen(false)
    setSelectedItem(null)
    loadData()
  }

  const renderItemCard = (item: InventoryItem) => (
    <Card key={item.id} className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">{item.name}</CardTitle>
            <CardDescription className="text-sm">
              Code: {item.code} | Category: {item.category?.name || 'N/A'}
            </CardDescription>
          </div>
          <Badge variant={item.is_active ? 'default' : 'secondary'}>
            {item.is_active ? 'Active' : 'Inactive'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Current Stock:</span>
            <div className="font-medium">{item.current_quantity || 0} {item.unit?.symbol || ''}</div>
          </div>
          <div>
            <span className="text-muted-foreground">Limit:</span>
            <div className="font-medium">{item.limit} {item.unit?.symbol || ''}</div>
          </div>
        </div>
        
        {item.description && (
          <div className="text-sm text-muted-foreground">
            {item.description}
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleUpdateQuantity(item)}
            className="flex-1"
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            Update Qty
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleToggleStatus(item)}
          >
            {item.is_active ? (
              <ToggleRight className="h-4 w-4" />
            ) : (
              <ToggleLeft className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDuplicate(item)}
          >
            <Copy className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )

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
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Inventory Items</h1>
          <p className="text-muted-foreground">
            Manage your medical and non-medical inventory items
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add New Item
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className='mb-2'>
          <TabsTrigger value="medical">
            Medical Items ({medicalItems.length})
          </TabsTrigger>
          <TabsTrigger value="non-medical">
            Non-Medical Items ({nonMedicalItems.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="medical">
          {medicalItems.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Package className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No Medical Items</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Get started by adding your first medical inventory item.
                </p>
                <Button onClick={() => setCreateDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Medical Item
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {medicalItems.map(renderItemCard)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="non-medical">
          {nonMedicalItems.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Package className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No Non-Medical Items</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Get started by adding your first non-medical inventory item.
                </p>
                <Button onClick={() => setCreateDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Non-Medical Item
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {nonMedicalItems.map(renderItemCard)}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <CreateItemDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={handleCreateSuccess}
        units={units}
        categories={categories}
      />

      <DuplicateItemDialog
        open={duplicateDialogOpen}
        onOpenChange={setDuplicateDialogOpen}
        item={selectedItem}
        onSuccess={handleDuplicateSuccess}
      />

      <UpdateQuantityDialog
        open={quantityDialogOpen}
        onOpenChange={setQuantityDialogOpen}
        item={selectedItem}
        onSuccess={handleQuantityUpdateSuccess}
      />
    </div>
  )
}
