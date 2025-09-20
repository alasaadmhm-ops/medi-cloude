'use client'

import React, { memo } from 'react'
import { ColumnDef, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'
import { Edit, Trash2, Eye, Upload, FileText } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Entity } from '@/types'
import useTraceUpdate from '@/hooks/useTraceUpdate'

interface CrudDataTableProps<TData extends Entity<any>, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  loading?: boolean
  onView?: (item: TData) => void
  onEdit?: (item: TData) => void
  onDelete?: (id: number) => void
  onUploadDocument?: (item: TData) => void
  onViewDocuments?: (item: TData) => void
  customActions?: (item: TData) => React.ReactNode
  canView?: boolean
  canDelete?: boolean
  canUpdate?: boolean
}

function CrudDataTable<TData extends Entity<any>, TValue>({
  columns,
  data,
  loading = false,
  onView,
  onEdit,
  onDelete,
  onUploadDocument,
  onViewDocuments,
  customActions,
  canView,
  canDelete,
  canUpdate
}: CrudDataTableProps<TData, TValue>) {
  const t = useTranslations()

  const tableColumns: ColumnDef<TData, TValue>[] = [
    ...columns,
    {
      id: 'actions',
      header: t('common.actions') || 'Actions',
      cell: ({ row }) => {
        const item = row.original as TData & { id: number }
        return (
          <div className="flex items-center gap-2">
            <>
              {customActions && customActions(item)}
              {canView && onView && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onView(item)}
                  className="h-8 w-8 p-0"
                  title="View details"
                >
                  <Eye className="h-4 w-4" />
                </Button>
              )}
              {canView && onViewDocuments && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onViewDocuments(item)}
                  className="h-8 w-8 p-0"
                  title="View documents"
                >
                  <FileText className="h-4 w-4" />
                </Button>
              )}
              {canUpdate && onUploadDocument && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onUploadDocument(item)}
                  className="h-8 w-8 p-0"
                  title="Upload document"
                >
                  <Upload className="h-4 w-4" />
                </Button>
              )}
              {canUpdate && onEdit && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit(item)}
                  className="h-8 w-8 p-0"
                  title="Edit"
                >
                  <Edit className="h-4 w-4" />
                </Button>
              )}
              {canDelete && onDelete && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        {t('crud.delete_confirmation') || 'Are you sure?'}
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        {t('crud.delete_description') ||
                          'This action cannot be undone. This will permanently delete the item.'}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>
                        {t('common.cancel') || 'Cancel'}
                      </AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => onDelete(item.id)}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        {t('common.delete') || 'Delete'}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </>
          </div>
        )
      },
    },
  ]

  const table = useReactTable({
    data,
    columns: tableColumns,
    getCoreRowModel: getCoreRowModel(),
  })

  useTraceUpdate({
    columns,
    data,
    loading,
    onView,
    onEdit,
    onDelete,
    onUploadDocument,
    onViewDocuments,
    customActions,
  }, "CrudDataTable")

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="overflow-hidden rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                {tableColumns.map((_, index) => (
                  <TableHead key={index}>
                    <div className="h-4 bg-muted animate-pulse rounded" />
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...Array(5)].map((_, index) => (
                <TableRow key={index}>
                  {tableColumns.map((_, cellIndex) => (
                    <TableCell key={cellIndex}>
                      <div className="h-4 bg-muted animate-pulse rounded" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-md border">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} data-state={row.getIsSelected() && 'selected'}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={tableColumns.length} className="h-24 text-center">
                {t('common.no_results') || 'No results.'}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}

// Memoize the component to prevent unnecessary re-renders
export default memo(CrudDataTable) as typeof CrudDataTable
