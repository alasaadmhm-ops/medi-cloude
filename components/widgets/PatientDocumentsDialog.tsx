'use client'

import { useState, useEffect, useCallback } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card, CardContent } from '@/components/ui/card'
import { FileIcon, DownloadIcon, CalendarIcon, Loader2 } from 'lucide-react'
import { documentsRepository, Document } from '@/lib/repositories/documents.repository'
import { Patient } from '@/types'
import moment from '@/lib/moment'

interface PatientDocumentsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  patient: Patient
  doctor?: boolean
}

export default function PatientDocumentsDialog({
  open,
  onOpenChange,
  patient,
  doctor
}: PatientDocumentsDialogProps) {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalDocuments, setTotalDocuments] = useState(0)
  const [downloadingDocumentId, setDownloadingDocumentId] = useState<number | null>(null)

  const loadDocuments = useCallback(
    async (page: number = 1) => {
      if (!patient?.id) return

      setLoading(true)
      setError(null)

      try {
        let response
        if (doctor) {
          response = await documentsRepository.getDoctorDocumentsByPatientId(patient.id, 20, page)
        } else {
          response = await documentsRepository.getDocumentsByPatientId(patient.id, 20, page)
        }
        
        if (response) {
          setDocuments(response.data)
          setCurrentPage(response.current_page)
          setTotalPages(response.last_page)
          setTotalDocuments(response.total)
        } else {
          setError('Failed to load documents')
        }
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Failed to load documents')
        setDocuments([])
      } finally {
        setLoading(false)
      }
    },
    [patient?.id]
  )

  useEffect(() => {
    if (open && patient?.id) {
      loadDocuments(1)
    }
  }, [open, patient?.id, loadDocuments])

  const handleDownloadDocument = async (documentToDownload: Document) => {
    if (!documentToDownload.file_exists) return

    setDownloadingDocumentId(documentToDownload.id)
    try {
      const blob = await documentsRepository.downloadDocument(patient.id, documentToDownload.id)
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = documentToDownload.filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Failed to download document:', error)
    } finally {
      setDownloadingDocumentId(null)
    }
  }

  const getFileTypeFromMimeType = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return 'Image'
    if (mimeType === 'application/pdf') return 'PDF'
    if (mimeType.includes('word')) return 'Word'
    if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) return 'Excel'
    return 'Document'
  }

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      loadDocuments(page)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[80vh] p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-xl font-semibold">
            Documents for {patient.first_name} {patient.last_name}
          </DialogTitle>
          {!loading && totalDocuments > 0 && (
            <p className="text-sm text-muted-foreground mt-1">
              {totalDocuments} document{totalDocuments !== 1 ? 's' : ''} found
            </p>
          )}
        </DialogHeader>

        <div className="flex-1 px-6 pb-6 w-full">
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Skeleton className="h-10 w-10 rounded" />
                        <div>
                          <Skeleton className="h-4 w-48 mb-2" />
                          <Skeleton className="h-3 w-32" />
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Skeleton className="h-8 w-20" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-8 text-red-500">
              <p>{error}</p>
              <Button 
                onClick={() => loadDocuments(currentPage)} 
                variant="outline" 
                size="sm" 
                className="mt-4"
              >
                Try Again
              </Button>
            </div>
          ) : documents.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <FileIcon className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p className="text-lg font-medium">No documents found</p>
              <p className="text-sm">This patient doesn't have any uploaded documents yet.</p>
            </div>
          ) : (
            <>
              <ScrollArea className="h-[400px] pr-4 w-full">
                <div className="space-y-4">
                  {documents.map((document) => (
                    <Card key={document.id} className="hover:shadow-md w-full transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 flex-1 min-w-0">
                            <div className="flex-shrink-0">
                              <FileIcon className="h-10 w-10 text-muted-foreground" />
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-sm mb-1 truncate">
                                {document.name}
                              </h4>
                              
                              <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                                <Badge variant="secondary" className="text-xs">
                                  {getFileTypeFromMimeType(document.mime_type)}
                                </Badge>
                                
                                <span className="flex items-center">
                                  <CalendarIcon className="h-3 w-3 mr-1" />
                                  {moment(document.created_at).format('MMM DD, YYYY')}
                                </span>
                                
                                <span>{document.size_formatted}</span>
                                
                                {document.document_type && (
                                  <Badge variant="outline" className="text-xs">
                                    {document.document_type.name}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 flex-shrink-0">
                            {document.file_exists ? (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleDownloadDocument(document)}
                                disabled={downloadingDocumentId === document.id}
                                className="text-xs"
                              >
                                {downloadingDocumentId === document.id ? (
                                  <>
                                    <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                    Downloading...
                                  </>
                                ) : (
                                  <>
                                    <DownloadIcon className="h-3 w-3 mr-1" />
                                    Download
                                  </>
                                )}
                              </Button>
                            ) : (
                              <Badge variant="destructive" className="text-xs">
                                File Missing
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>

              {totalPages > 1 && (
                <div className="flex justify-center items-center space-x-2 mt-6 pt-4 border-t">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage <= 1}
                  >
                    Previous
                  </Button>
                  
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }

                      return (
                        <Button
                          key={pageNum}
                          size="sm"
                          variant={currentPage === pageNum ? "default" : "outline"}
                          onClick={() => handlePageChange(pageNum)}
                          className="w-8 h-8 p-0 text-xs"
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
