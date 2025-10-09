'use client'

import React, { useState, useRef } from 'react'
import CRUD, { CrudFieldProps } from '@/components/widgets/crud'
import { usePageHeader } from '@/hooks/use-page-header'
import { FileLineChart, FlaskConical } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { UserPermission } from '@/types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { labOrdersRepository } from '@/lib/repositories'
import { ColumnDef } from '@tanstack/react-table'
import { Truck, FileText, Eye } from 'lucide-react'
import AddDocumentsToOrder from '@/components/lab/AddDocumentsToOrder'
import ViewOrderDocuments from '@/components/lab/ViewOrderDocuments'
import { CRUDRef } from '@/components/widgets/crud'

const labOrderSchema = yup.object({
  patient_id: yup.number().required('Patient is required'),
  doctor_id: yup.number().required('Doctor is required'),
  lab_id: yup.number().required('Lab is required'),
  lab_item_id: yup.number().required('Lab item is required'),
  type: yup.string().oneOf(['prosthetic', 'implant', 'orthodontic', 'lab_service', 'other']).required('Order type is required'),
  cost: yup.number().positive('Cost must be positive').required('Cost is required'),
  expected_delivery_date: yup.string().optional(),
  notes: yup.string().optional(),
})

const labOrderFieldConfigs = [
  {
    name: 'patient_id',
    label: 'Patient',
    type: 'patient-select' as const,
    placeholder: 'Select patient',
    required: true,
  },
  {
    name: 'doctor_id',
    label: 'Doctor',
    type: 'doctor-select' as const,
    placeholder: 'Select doctor',
    required: true,
  },
  {
    name: 'lab_id',
    label: 'Lab',
    type: 'lab-select' as const,
    placeholder: 'Select lab',
    required: true,
  },
  {
    name: 'lab_item_id',
    label: 'Lab Item',
    type: 'lab-item-select' as const,
    placeholder: 'Select lab item',
    required: true,
  },
  {
    name: 'type',
    label: 'Order Type',
    type: 'lab-order-type-select' as const,
    placeholder: 'Select order type',
    required: true,
  },
  {
    name: 'cost',
    label: 'Cost',
    type: 'money' as const,
    placeholder: 'Enter cost',
    required: true,
  },
  {
    name: 'expected_delivery_date',
    label: 'Expected Delivery Date',
    type: 'date' as const,
    placeholder: 'Select expected delivery date',
  },
  {
    name: 'notes',
    label: 'Notes',
    type: 'textarea' as const,
    placeholder: 'Enter additional notes',
    rows: 3,
  },
]

const viewLabOrderFieldConfigs = [
  {
    name: 'patient.id',
    label: 'Patient',
    type: 'patient-select' as const,
    placeholder: 'Select patient',
    required: true,
  },
  {
    name: 'doctor.id',
    label: 'Doctor',
    type: 'doctor-select' as const,
    placeholder: 'Select doctor',
    required: true,
  },
  {
    name: 'lab.id',
    label: 'Lab',
    type: 'lab-select' as const,
    placeholder: 'Select lab',
    required: true,
  },
  {
    name: 'lab_item.id',
    label: 'Lab Item',
    type: 'lab-item-select' as const,
    placeholder: 'Select lab item',
    required: true,
  },
  {
    name: 'type',
    label: 'Order Type',
    type: 'lab-order-type-select' as const,
    placeholder: 'Select order type',
    required: true,
  },
  {
    name: 'cost',
    label: 'Cost',
    type: 'number' as const,
    placeholder: 'Enter cost',
    required: true,
  },
  {
    name: 'expected_delivery_date',
    label: 'Expected Delivery Date',
    type: 'date' as const,
    placeholder: 'Select expected delivery date',
  },
  {
    name: 'notes',
    label: 'Notes',
    type: 'textarea' as const,
    placeholder: 'Enter additional notes',
    rows: 3,
  },
]

const getStatusBadge = (status: string) => {
  const statusConfig = {
    new: { variant: 'secondary' as const, label: 'New' },
    in_progress: { variant: 'default' as const, label: 'In Progress' },
    completed: { variant: 'secondary' as const, label: 'Completed' },
    delivered: { variant: 'default' as const, label: 'Delivered' },
    cancelled: { variant: 'destructive' as const, label: 'Cancelled' },
  }

  const config = statusConfig[status as keyof typeof statusConfig] || { variant: 'secondary' as const, label: status }
  return <Badge variant={config.variant}>{config.label}</Badge>
}

const getPaymentStatusBadge = (paymentStatus: string) => {
  const statusConfig = {
    pending: { variant: 'secondary' as const, label: 'Pending' },
    paid: { variant: 'default' as const, label: 'Paid' },
    partial: { variant: 'secondary' as const, label: 'Partial' },
    unpaid: { variant: 'destructive' as const, label: 'Unpaid' },
  }

  const config = statusConfig[paymentStatus as keyof typeof statusConfig] || { variant: 'secondary' as const, label: paymentStatus }
  return <Badge variant={config.variant}>{config.label}</Badge>
}

const tableColumns: ColumnDef<any, any>[] = [
  {
    accessorFn: (row) => row.doctor.name,
    header: 'Doctor'
  },
  {
    accessorFn: (row) => row.lab.name,
    header: 'Lab'
  },
  {
    header: 'Lab Item',
    accessorFn: (row) => row.lab_item.name,
  },
  {
    header: 'Type',
    accessorKey: 'type',
  },
  {
    header: 'Cost',
    accessorFn: (row) => row.cost,
  },
  {
    header: 'Expected Delivery Date',
    accessorFn: (row) => row.expected_delivery_date,
  },
  {
    header: 'Notes',
    accessorFn: (row) => row.notes,
  },
  {
    header: 'Status',
    accessorKey: 'status',
    cell: ({ getValue }) => {
      const value = getValue()
      return getStatusBadge(value)
    },
  },
  {
    header: 'Paid',
    accessorKey: 'payment_status',
    cell: ({ getValue }) => {
      const value = getValue()
      return getPaymentStatusBadge(value)
    },
  },
]

export default function LabOrdersPage() {
  const t = useTranslations('pages')
  
  // Set page header
  usePageHeader(FlaskConical, t('lab_orders'))
  
  const [loading, setLoading] = useState(false)
  const [documentsDialogOpen, setDocumentsDialogOpen] = useState(false)
  const [viewDocumentsDialogOpen, setViewDocumentsDialogOpen] = useState(false)
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null)
  const [selectedOrderNumber, setSelectedOrderNumber] = useState<string>('')

  const handleMarkAsPaid = async (orderId: number) => {
    setLoading(true)
    try {
      await labOrdersRepository.markAsPaid(orderId, {
        payment_status: 'paid',
        is_lab_paid: true,
        payment_notes: 'Payment processed'
      })
      // Refresh the data
      crudRef.current?.refresh()
    } catch (error) {
      console.error('Error marking order as paid:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleMarkAsDelivered = async (orderId: number) => {
    setLoading(true)
    try {
      await labOrdersRepository.update(orderId, {
        status: 'delivered',
        actual_delivery_date: new Date().toISOString().split('T')[0]
      })
      // Refresh the data
      crudRef.current?.refresh()
    } catch (error) {
      console.error('Error marking order as delivered:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleOrderCreated = (order: any) => {
    setSelectedOrderId(order.id)
    setSelectedOrderNumber(order.order_number)
    setDocumentsDialogOpen(true)
  }

  const handleDocumentsAdded = () => {
    // Refresh the data to show updated order
    crudRef.current?.refresh()
  }

  const handleAddDocumentsToExistingOrder = (order: any) => {
    setSelectedOrderId(order.id)
    setSelectedOrderNumber(order.order_number)
    setDocumentsDialogOpen(true)
  }

  const handleShowDocuments = (order: any) => {
    setSelectedOrderId(order.id)
    setSelectedOrderNumber(order.order_number)
    setViewDocumentsDialogOpen(true)
  }

  const crudRef = useRef<CRUDRef>(null)

  return (
    <>
      <CRUD
        ref={crudRef}
        resourceEndpoint="lab-orders/orders"
        schema={labOrderSchema}
        fieldConfigs={labOrderFieldConfigs}
        viewFieldConfigs={viewLabOrderFieldConfigs}
        tableColumns={tableColumns}
        title="Lab Orders Management"
        createButtonText="Create New Lab Order"
        hasPagination={true}
        createPermission={UserPermission.MANAGE_LAB_ORDERS}
        updatePermission={UserPermission.MANAGE_LAB_ORDERS}
        deletePermission={UserPermission.MANAGE_LAB_ORDERS}
        viewPermission={UserPermission.MANAGE_LAB_ORDERS}
        customActions={(item) => (
          <div className="flex gap-2 items-center">
            <div className="flex gap-1">
              {item.payment_status !== 'paid' && item.status !== 'delivered' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleMarkAsPaid(item.id)}
                  disabled={loading}
                  className="text-green-700 border-green-200 hover:bg-green-50"
                >
                  Mark Paid
                </Button>
              )}
              {item.payment_status === 'paid' && item.status !== 'delivered' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleMarkAsDelivered(item.id)}
                  disabled={loading}
                  className="text-blue-700 border-blue-200 hover:bg-blue-50"
                >
                  <Truck className='size-4' />
                  Mark Delivered
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleShowDocuments(item)}
                className="h-8 w-8 p-0"
                title="Show documents"
              >
                <FileLineChart className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleAddDocumentsToExistingOrder(item)}
                className="h-8 w-8 p-0"
                title="Add documents"
              >
                <FileText className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
        onCreated={handleOrderCreated}
      />

      {selectedOrderId && (
        <>
          <AddDocumentsToOrder
            open={documentsDialogOpen}
            onClose={() => setDocumentsDialogOpen(false)}
            orderId={selectedOrderId}
            orderNumber={selectedOrderNumber}
            onDocumentsAdded={handleDocumentsAdded}
          />
          <ViewOrderDocuments
            open={viewDocumentsDialogOpen}
            onClose={() => setViewDocumentsDialogOpen(false)}
            orderId={selectedOrderId}
            orderNumber={selectedOrderNumber}
          />
        </>
      )}
    </>
  )
}
