'use client'

import React, { memo } from 'react'
import { useTranslations } from 'next-intl'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'

interface PaginationState {
  page: number
  perPage: number
  total: number
}

interface CrudPaginationProps {
  paginationState: PaginationState
  onPageChange: (page: number) => void
  loading?: boolean
}

function CrudPagination({
  paginationState,
  onPageChange,
  loading = false,
}: CrudPaginationProps) {
  const t = useTranslations()
  const { page, perPage, total } = paginationState

  const totalPages = Math.ceil(total / perPage)

  if (totalPages <= 1) {
    return null
  }

  const startItem = (page - 1) * perPage + 1
  const endItem = Math.min(page * perPage, total)

  const getVisiblePages = () => {
    const pages: (number | 'ellipsis')[] = []
    const maxVisiblePages = 5

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      pages.push(1)

      if (page > 3) {
        pages.push('ellipsis')
      }

      const start = Math.max(2, page - 1)
      const end = Math.min(totalPages - 1, page + 1)

      for (let i = start; i <= end; i++) {
        pages.push(i)
      }

      if (page < totalPages - 2) {
        pages.push('ellipsis')
      }

      if (totalPages > 1) {
        pages.push(totalPages)
      }
    }

    return pages
  }

  const visiblePages = getVisiblePages()

  console.log("---------- crud pagination")

  return (
    <div className="flex items-center justify-between px-2">
      <div className="text-sm text-muted-foreground">
        {t('pagination.showing') || 'Showing'}{' '}
        <strong>{startItem}-{endItem}</strong>{' '}
        {t('pagination.of') || 'of'}{' '}
        <strong>{total}</strong>{' '}
        {t('pagination.results') || 'results'}
      </div>

      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              onClick={(e) => {
                e.preventDefault()
                if (page > 1 && !loading) {
                  onPageChange(page - 1)
                }
              }}
              className={
                page <= 1 || loading
                  ? 'pointer-events-none opacity-50'
                  : 'cursor-pointer'
              }
            />
          </PaginationItem>

          {visiblePages.map((pageNumber, index) =>
            pageNumber === 'ellipsis' ? (
              <PaginationItem key={`ellipsis-${index}`}>
                <PaginationEllipsis />
              </PaginationItem>
            ) : (
              <PaginationItem key={pageNumber}>
                <PaginationLink
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    if (!loading) {
                      onPageChange(pageNumber)
                    }
                  }}
                  isActive={pageNumber === page}
                  className={loading ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                >
                  {pageNumber}
                </PaginationLink>
              </PaginationItem>
            )
          )}

          <PaginationItem>
            <PaginationNext
              href="#"
              onClick={(e) => {
                e.preventDefault()
                if (page < totalPages && !loading) {
                  onPageChange(page + 1)
                }
              }}
              className={
                page >= totalPages || loading
                  ? 'pointer-events-none opacity-50'
                  : 'cursor-pointer'
              }
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}

// Memoize the component to prevent unnecessary re-renders
export default memo(CrudPagination)
