import React, { memo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { PlusIcon, TrashIcon } from 'lucide-react'
import { Visit } from '@/types/visits'
import ProcedureSelect from '@/components/form/procedureSelect'
import moment from '@/lib/moment'

interface ProceduresTabProps {
  visit: Visit
  addProcedureDialogOpen: boolean
  setAddProcedureDialogOpen: (open: boolean) => void
  selectedProcedures: any[]
  setSelectedProcedures: (procedures: any[]) => void
  addingProcedures: boolean
  removingProcedure: number | null
  onAddProcedures: () => void
  onRemoveProcedure: (procedureId: number) => void
  onCancelAddProcedure: () => void
}

export const ProceduresTab = memo(({
  visit,
  addProcedureDialogOpen,
  setAddProcedureDialogOpen,
  selectedProcedures,
  setSelectedProcedures,
  addingProcedures,
  removingProcedure,
  onAddProcedures,
  onRemoveProcedure,
  onCancelAddProcedure
}: ProceduresTabProps) => {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Procedures Performed</CardTitle>
            <CardDescription>
              {visit.procedures.length} procedure{visit.procedures.length !== 1 ? 's' : ''} performed during this visit
            </CardDescription>
          </div>
          <Dialog open={addProcedureDialogOpen} onOpenChange={setAddProcedureDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusIcon className="h-4 w-4 mr-2" />
                Add Procedure
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Add Procedures to Visit</DialogTitle>
                <DialogDescription>
                  Select procedures to add to this visit for {visit.patient.first_name} {visit.patient.last_name}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="procedures">Procedures</Label>
                  <ProcedureSelect
                    value={selectedProcedures}
                    onChange={(procedures) => {
                      setSelectedProcedures(Array.isArray(procedures) ? procedures : procedures ? [procedures] : [])
                    }}
                    placeholder="Select procedures to add"
                    multiple={true}
                    allowNone={false}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={onCancelAddProcedure}>
                  Cancel
                </Button>
                <Button
                  onClick={onAddProcedures}
                  disabled={selectedProcedures.length === 0 || addingProcedures}
                >
                  {addingProcedures ? 'Adding...' : `Add ${selectedProcedures.length} Procedure${selectedProcedures.length !== 1 ? 's' : ''}`}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visit.procedures.map((procedure) => (
            <Card key={procedure.id} className="border-2">
              <CardContent className="pt-6">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium">{procedure.name}</h4>
                      <p className="text-sm text-gray-600">Code: {procedure.code}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={procedure.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                        {procedure.status.toUpperCase()}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onRemoveProcedure(procedure.id)}
                        disabled={removingProcedure === procedure.id}
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        {removingProcedure === procedure.id ? (
                          <div className="h-4 w-4 animate-spin border-2 border-red-600 border-t-transparent rounded-full" />
                        ) : (
                          <TrashIcon className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Estimated Cost</p>
                    <p className="text-lg font-medium">${procedure.est_cost}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Sessions</p>
                    <p>{procedure.est_sessions_num} session{procedure.est_sessions_num !== 1 ? 's' : ''}</p>
                  </div>
                  {procedure.procedure_document_consent && (
                    <div>
                      <p className="text-sm font-medium text-gray-600">Consent Document</p>
                      <p className="text-sm text-blue-600">{procedure.procedure_document_consent}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-gray-600">Performed At</p>
                    <p className="text-sm">{moment(procedure.pivot.created_at).format('MMMM D, YYYY [at] h:mm A')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        {visit.procedures.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">No procedures performed during this visit</p>
            <p className="text-sm text-gray-400 mt-2">Use the "Add Procedure" button above to add procedures to this visit</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
})

ProceduresTab.displayName = 'ProceduresTab'
