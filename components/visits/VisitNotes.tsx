import React, { memo, useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Visit } from '@/types/visits'
import { visitsRepository } from '@/lib/repositories/visits.repository'
import { toast } from 'sonner'
import { Pencil, Save, X } from 'lucide-react'

interface VisitNotesProps {
  visit: Visit
  onUpdate?: () => void
}

export const VisitNotes = memo(({ visit, onUpdate }: VisitNotesProps) => {
  const [isEditing, setIsEditing] = useState(false)
  const [notes, setNotes] = useState(visit.notes || '')

  // Sync local notes state when visit prop changes
  useEffect(() => {
    if (!isEditing) {
      setNotes(visit.notes || '')
    }
  }, [visit.notes, isEditing])
  const [isSaving, setIsSaving] = useState(false)

  const handleEdit = () => {
    setIsEditing(true)
    setNotes(visit.notes || '')
  }

  const handleCancel = () => {
    setIsEditing(false)
    setNotes(visit.notes || '')
  }

  const handleSave = async () => {
    if (isSaving) return

    setIsSaving(true)
    try {
      await visitsRepository.updateVisitNotes(visit.id, notes)
      onUpdate?.()
      setIsEditing(false)
      toast.success('Visit notes updated successfully')
    } catch (error) {
      console.error('Failed to update visit notes:', error)
      toast.error('Failed to update visit notes')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-lg">Visit Notes</CardTitle>
          {!isEditing && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleEdit}
              className="gap-2"
            >
              <Pencil className="h-4 w-4" />
              Edit
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <div className="space-y-4">
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Enter visit notes..."
                className="min-h-[200px] resize-y"
                maxLength={2000}
              />
              <div className="text-sm text-muted-foreground text-right">
                {notes.length} / 2000 characters
              </div>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={handleCancel}
                  disabled={isSaving}
                  className="gap-2"
                >
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="gap-2"
                >
                  <Save className="h-4 w-4" />
                  {isSaving ? 'Saving...' : 'Save Notes'}
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-sm font-medium text-gray-600 mb-2">Notes</p>
              {visit.notes ? (
                <p className="text-sm text-gray-900 whitespace-pre-wrap">{visit.notes}</p>
              ) : (
                <p className="text-sm text-muted-foreground italic">No notes available</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
})

VisitNotes.displayName = 'VisitNotes'
