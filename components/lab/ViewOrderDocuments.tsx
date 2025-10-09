'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { FileText, Download, Image, FileIcon, User, Calendar } from 'lucide-react'
import { labOrdersRepository, type LabOrderDocument } from '@/lib/repositories'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import Cookies from 'js-cookie'

interface ViewOrderDocumentsProps {
  open: boolean
  onClose: () => void
  orderId: number
  orderNumber: string
}

export default function ViewOrderDocuments({
  open,
  onClose,
  orderId,
  orderNumber
}: ViewOrderDocumentsProps) {
  const [documents, setDocuments] = useState<LabOrderDocument[]>([])
  const [loading, setLoading] = useState(false)
  const [downloadingId, setDownloadingId] = useState<number | null>(null)

  useEffect(() => {
    if (open && orderId) {
      fetchDocuments()
    }
  }, [open, orderId])

  const fetchDocuments = async () => {
    setLoading(true)
    try {
      const response = await labOrdersRepository.getDocuments(orderId)
      setDocuments(response)
    } catch (error) {
      console.error('Error fetching documents:', error)
      toast.error('Failed to load documents')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async (doc: LabOrderDocument) => {
    setDownloadingId(doc.id)
    
    try {
      const baseURL = process.env.NEXT_PUBLIC_API_URL || '/api'
      const url = `${baseURL}/lab-orders/orders/${orderId}/documents/${doc.id}/download`
      const token = Cookies.get('auth_token')
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      })

      if (response.ok) {
        const blob = await response.blob()
        
        let filename = doc.file_name
        const contentDisposition = response.headers.get('Content-Disposition')
        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename="?(.+?)"?$/i)
          if (filenameMatch && filenameMatch[1]) {
            filename = filenameMatch[1]
          }
        }
        
        const a = document.createElement('a')
        const objectUrl = URL.createObjectURL(blob)
        a.href = objectUrl
        a.download = filename
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(objectUrl)
        
        toast.success('Document downloaded successfully!')
      } else {
        let errorMessage = 'Failed to download document'
        try {
          const errorData = await response.json()
          errorMessage = errorData.message || errorMessage
        } catch {
          errorMessage = response.statusText || errorMessage
        }
        toast.error(errorMessage)
      }
    } catch (error) {
      console.error('Download error:', error)
      toast.error('An unexpected error occurred during download')
    } finally {
      setDownloadingId(null)
    }
  }

  const getFileIcon = (doc: LabOrderDocument) => {
    if (doc.is_image) {
      return <Image className="h-5 w-5 text-blue-500" />
    } else if (doc.is_pdf) {
      return <FileText className="h-5 w-5 text-red-500" />
    } else if (doc.is_3d_file) {
      return <FileIcon className="h-5 w-5 text-purple-500" />
    }
    return <FileIcon className="h-5 w-5 text-gray-500" />
  }

  const getFileTypeBadge = (doc: LabOrderDocument) => {
    if (doc.is_image) {
      return <Badge variant="secondary" className="bg-blue-100 text-blue-800">Image</Badge>
    } else if (doc.is_pdf) {
      return <Badge variant="secondary" className="bg-red-100 text-red-800">PDF</Badge>
    } else if (doc.is_3d_file) {
      return <Badge variant="secondary" className="bg-purple-100 text-purple-800">3D File</Badge>
    }
    return <Badge variant="secondary">{doc.file_type.toUpperCase()}</Badge>
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Order Documents</DialogTitle>
          <DialogDescription>
            Documents for lab order #{orderNumber}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 min-h-0">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-sm text-gray-500">Loading documents...</div>
            </div>
          ) : documents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileText className="h-12 w-12 text-gray-300 mb-3" />
              <p className="text-sm text-gray-500">No documents found</p>
              <p className="text-xs text-gray-400 mt-1">Documents uploaded for this order will appear here</p>
            </div>
          ) : (
            <ScrollArea className="h-[400px] pr-4">
              <div className="space-y-3">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        {getFileIcon(doc)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium truncate" title={doc.file_name}>
                              {doc.file_name}
                            </h4>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              {getFileTypeBadge(doc)}
                              <span className="text-xs text-gray-500">
                                {doc.formatted_file_size}
                              </span>
                            </div>
                          </div>
                          
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDownload(doc)}
                            disabled={downloadingId === doc.id}
                            className="shrink-0"
                          >
                            <Download className="h-4 w-4 mr-1" />
                            {downloadingId === doc.id ? 'Downloading...' : 'Download'}
                          </Button>
                        </div>

                        {doc.notes && (
                          <div className="bg-gray-50 rounded p-2 mb-2">
                            <p className="text-xs text-gray-600 italic">{doc.notes}</p>
                          </div>
                        )}

                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            <span>{doc.uploaded_by.name}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            <span>{formatDate(doc.created_at)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>

        <div className="flex justify-end pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

