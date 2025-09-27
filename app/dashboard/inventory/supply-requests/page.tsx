'use client'

import React, { useState, useEffect } from 'react'
import { ClipboardList, Plus, Eye, Edit, Trash2, Check, X, Truck, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { usePageHeader } from '@/hooks/use-page-header'
import { supplyRequestsRepository, inventoryItemsRepository } from '@/lib/repositories'
import { SupplyRequest, InventoryItem } from '@/types'
import { CreateSupplyRequestDialog } from '@/components/inventory/CreateSupplyRequestDialog'
import { ViewSupplyRequestDialog } from '@/components/inventory/ViewSupplyRequestDialog'
import { EditSupplyRequestDialog } from '@/components/inventory/EditSupplyRequestDialog'

export default function SupplyRequestsPage() {
  usePageHeader(ClipboardList, 'Supply Requests')

  const [supplyRequests, setSupplyRequests] = useState<SupplyRequest[]>([])
  const [items, setItems] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState<SupplyRequest | null>(null)

  const loadData = async () => {
    try {
      setLoading(true)
      const [requestsData, itemsData] = await Promise.all([
        supplyRequestsRepository.getAllSupplyRequests(),
        inventoryItemsRepository.getAllItems()
      ])
      
      setSupplyRequests(requestsData)
      setItems(itemsData)
    } catch (error: any) {
      toast.error('Failed to load supply requests')
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleView = (request: SupplyRequest) => {
    setSelectedRequest(request)
    setViewDialogOpen(true)
  }

  const handleEdit = (request: SupplyRequest) => {
    setSelectedRequest(request)
    setEditDialogOpen(true)
  }

  const handleDelete = async (request: SupplyRequest) => {
    if (!confirm('Are you sure you want to delete this supply request?')) return

    try {
      await supplyRequestsRepository.deleteSupplyRequest(request.id)
      toast.success('Supply request deleted successfully')
      loadData()
    } catch (error: any) {
      toast.error('Failed to delete supply request')
      console.error('Error deleting supply request:', error)
    }
  }

  const handleApprove = async (request: SupplyRequest) => {
    try {
      await supplyRequestsRepository.approveSupplyRequest(request.id)
      toast.success('Supply request approved successfully')
      loadData()
    } catch (error: any) {
      toast.error('Failed to approve supply request')
      console.error('Error approving supply request:', error)
    }
  }

  const handleReject = async (request: SupplyRequest) => {
    const reason = prompt('Enter reason for rejection:')
    if (!reason) return

    try {
      await supplyRequestsRepository.rejectSupplyRequest(request.id, { reason })
      toast.success('Supply request rejected successfully')
      loadData()
    } catch (error: any) {
      toast.error('Failed to reject supply request')
      console.error('Error rejecting supply request:', error)
    }
  }

  const handleCreateSuccess = () => {
    setCreateDialogOpen(false)
    loadData()
  }

  const handleEditSuccess = () => {
    setEditDialogOpen(false)
    setSelectedRequest(null)
    loadData()
  }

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
          <h1 className="text-2xl font-semibold tracking-tight">Supply Requests</h1>
          <p className="text-muted-foreground">
            Manage supply requests and track their approval status
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Request
        </Button>
      </div>

      {supplyRequests.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <ClipboardList className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Supply Requests</h3>
            <p className="text-muted-foreground text-center mb-4">
              Get started by creating your first supply request.
            </p>
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              New Request
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {supplyRequests.map((request) => (
            <Card key={request.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">
                      {request.item?.name || 'Unknown Item'}
                    </CardTitle>
                    <CardDescription className="text-sm">
                      Quantity: {request.quantity} {request.item?.unit?.symbol || ''} • 
                      Type: {request.type === 'manual' ? 'Manual' : 'Automatic'} • 
                      {formatDate(request.created_at)}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getStatusColor(request.status)}>
                      <div className="flex items-center gap-1">
                        {getStatusIcon(request.status)}
                        {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                      </div>
                    </Badge>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleView(request)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {request.status === 'pending' && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(request)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleApprove(request)}
                            className="text-green-600 hover:text-green-700"
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleReject(request)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(request)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {request.notes && (
                  <div className="text-sm text-muted-foreground">
                    {request.notes}
                  </div>
                )}
                {request.reason && (
                  <div className="text-sm text-muted-foreground mt-2">
                    <strong>Reason:</strong> {request.reason}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <CreateSupplyRequestDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={handleCreateSuccess}
        items={items}
      />

      <ViewSupplyRequestDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        request={selectedRequest}
      />

      <EditSupplyRequestDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        request={selectedRequest}
        items={items}
        onSuccess={handleEditSuccess}
      />
    </div>
  )
}
