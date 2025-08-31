'use client'

import { useParams } from 'next/navigation'
import { useCallback, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog } from '@/components/ui/dialog'
import { Upload } from 'lucide-react'
import { useVisitData } from '@/hooks/use-visit-data'
import { useVisitStatus } from '@/hooks/use-visit-status'
import { useVisitProcedures } from '@/hooks/use-visit-procedures'
import { VisitHeader } from '@/components/visits/VisitHeader'
import { VisitOverview } from '@/components/visits/VisitOverview'
import { PatientTab } from '@/components/visits/PatientTab'
import { AppointmentTab } from '@/components/visits/AppointmentTab'
import { ProceduresTab } from '@/components/visits/ProceduresTab'
import { StatusUpdateDialog } from '@/components/visits/StatusUpdateDialog'
import PatientDocumentUploadModal from '@/components/widgets/crud/PatientDocumentUploadModal'

export default function VisitDetailsPage() {
  const params = useParams()
  const visitId = params.visitId as string
  
  const { visit, loading, error, setVisit } = useVisitData(visitId)
  const [documentUploadOpen, setDocumentUploadOpen] = useState(false)
  
  const {
    statusDialogOpen,
    setStatusDialogOpen,
    selectedStatus,
    setSelectedStatus,
    statusNotes,
    setStatusNotes,
    updatingStatus,
    handleStatusUpdate,
    resetStatusDialog
  } = useVisitStatus(visitId, setVisit)
  
  const {
    addProcedureDialogOpen,
    setAddProcedureDialogOpen,
    selectedProcedures,
    setSelectedProcedures,
    addingProcedures,
    removingProcedure,
    handleAddProcedures,
    handleRemoveProcedure,
    resetProcedureDialog
  } = useVisitProcedures(visitId, setVisit)

  const handleStatusUpdateWithErrorHandling = useCallback(async () => {
    try {
      await handleStatusUpdate()
    } catch (err) {
      console.error('Failed to update status:', err)
    }
  }, [handleStatusUpdate])

  const handleAddProceduresWithErrorHandling = useCallback(async () => {
    if (!visit) return
    try {
      await handleAddProcedures(visit)
    } catch (err) {
      console.error('Failed to add procedures:', err)
    }
  }, [visit, handleAddProcedures])

  const handleRemoveProcedureWithErrorHandling = useCallback(async (procedureId: number) => {
    if (!visit) return
    try {
      await handleRemoveProcedure(procedureId, visit)
    } catch (err) {
      console.error('Failed to remove procedure:', err)
    }
  }, [visit, handleRemoveProcedure])

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded mb-4 w-48"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <p className="text-red-500 mb-4">Error: {error}</p>
              <Button onClick={() => window.location.reload()}>
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!visit) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <p className="text-gray-500">Visit not found</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
        <VisitHeader visit={visit} onUpdateStatus={() => setStatusDialogOpen(true)} />
        <StatusUpdateDialog
          visit={visit}
          open={statusDialogOpen}
          onOpenChange={setStatusDialogOpen}
          selectedStatus={selectedStatus}
          setSelectedStatus={setSelectedStatus}
          statusNotes={statusNotes}
          setStatusNotes={setStatusNotes}
          updatingStatus={updatingStatus}
          onStatusUpdate={handleStatusUpdateWithErrorHandling}
          onCancel={resetStatusDialog}
        />
      </Dialog>

      <div className="flex justify-end">
        <Button
          onClick={() => setDocumentUploadOpen(true)}
          className="flex items-center gap-2"
        >
          <Upload className="h-4 w-4" />
          Upload Patient Document
        </Button>
      </div>

      <PatientDocumentUploadModal
        open={documentUploadOpen}
        onOpenChange={setDocumentUploadOpen}
        patientId={visit.patient_id}
        patientName={`${visit.patient.first_name} ${visit.patient.last_name}`}
        onSuccess={() => {
          // Optional: Add any refresh logic here if needed
        }}
      />

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="patient">Patient</TabsTrigger>
          <TabsTrigger value="appointment">Appointment</TabsTrigger>
          <TabsTrigger value="procedures">Procedures</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <VisitOverview visit={visit} />
        </TabsContent>

        <TabsContent value="patient">
          <PatientTab visit={visit} />
        </TabsContent>

        <TabsContent value="appointment">
          <AppointmentTab visit={visit} />
        </TabsContent>

        <TabsContent value="procedures">
          <ProceduresTab
            visit={visit}
            addProcedureDialogOpen={addProcedureDialogOpen}
            setAddProcedureDialogOpen={setAddProcedureDialogOpen}
            selectedProcedures={selectedProcedures}
            setSelectedProcedures={setSelectedProcedures}
            addingProcedures={addingProcedures}
            removingProcedure={removingProcedure}
            onAddProcedures={handleAddProceduresWithErrorHandling}
            onRemoveProcedure={handleRemoveProcedureWithErrorHandling}
            onCancelAddProcedure={resetProcedureDialog}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
