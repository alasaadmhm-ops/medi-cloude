import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import PatientSelect from '@/components/form/patientSelect'
import DoctorSelect from '@/components/form/doctorSelect'
import ClinicSelect from '@/components/form/clinicSelect'
import { useTranslations } from 'next-intl'
import React, { useState, useEffect } from 'react'
import { AppointmentApiResponse, CreateAppointmentData } from '@/types/appointments'

interface UpdateAppointmentDialogProps {
    appointment: AppointmentApiResponse | null
    open: boolean
    onClose: () => void
    onUpdate: (id: number, data: Partial<CreateAppointmentData>) => void
    onDelete: (id: number) => void
}

const appointmentTypes = [
    { value: 'consultation', label: 'Consultation' },
    { value: 'follow_up', label: 'Follow Up' },
    { value: 'emergency', label: 'Emergency' },
    { value: 'routine_checkup', label: 'Routine Checkup' }
]

export default function UpdateAppointmentDialog({
    appointment,
    open,
    onClose,
    onUpdate,
    onDelete
}: UpdateAppointmentDialogProps) {
    const t = useTranslations('appointmentSchedule')
    const [formData, setFormData] = useState<Partial<CreateAppointmentData>>({})
    const [showDeleteDialog, setShowDeleteDialog] = useState(false)

    useEffect(() => {
        if (appointment && open) {
            setFormData({
                patient_id: appointment.patient_id,
                doctor_id: appointment.doctor_id,
                clinic_id: appointment.clinic_id,
                appointment_date: appointment.appointment_date,
                start_time: appointment.start_time,
                end_time: appointment.end_time,
                appointment_type: appointment.appointment_type,
                reason: appointment.reason,
                notes: appointment.notes || '',
                fee: appointment.fee
            })
        }
    }, [appointment, open])

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (appointment) {
            onUpdate(appointment.id, formData)
        }
    }

    const handleDelete = () => {
        if (appointment) {
            onDelete(appointment.id)
            setShowDeleteDialog(false)
        }
    }

    const handleFieldChange = (field: keyof CreateAppointmentData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }))
    }

    if (!appointment) return null

    return (
        <>
            <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
                <form onSubmit={handleSubmit}>
                    <DialogContent className='sm:max-w-3xl'>
                        <DialogHeader>
                            <DialogTitle>Update Appointment</DialogTitle>
                            <DialogDescription>
                                Modify the appointment details below
                            </DialogDescription>
                        </DialogHeader>
                        
                        <div className='space-y-4'>
                            <div className='grid grid-cols-2 gap-4'>
                                <div className='space-y-2'>
                                    <Label htmlFor="patient">Patient *</Label>
                                    <PatientSelect
                                        value={formData.patient_id?.toString() || ''}
                                        onChange={(value) => handleFieldChange('patient_id', parseInt(value))}
                                        className='w-full'
                                    />
                                </div>
                                <div className='space-y-2'>
                                    <Label htmlFor="doctor">Doctor *</Label>
                                    <DoctorSelect
                                        value={formData.doctor_id?.toString() || ''}
                                        onChange={(value) => handleFieldChange('doctor_id', parseInt(value))}
                                        className='w-full'
                                    />
                                </div>
                            </div>

                            <div className='space-y-2'>
                                <Label htmlFor="clinic">Clinic *</Label>
                                <ClinicSelect
                                    value={formData.clinic_id?.toString() || ''}
                                    onChange={(value) => handleFieldChange('clinic_id', parseInt(value))}
                                    className='w-full'
                                />
                            </div>

                            <div className='grid grid-cols-3 gap-4'>
                                <div className='space-y-2'>
                                    <Label htmlFor="date">Date *</Label>
                                    <Input
                                        id="date"
                                        type="date"
                                        value={formData.appointment_date || ''}
                                        onChange={(e) => handleFieldChange('appointment_date', e.target.value)}
                                        required
                                    />
                                </div>
                                <div className='space-y-2'>
                                    <Label htmlFor="startTime">Start Time *</Label>
                                    <Input
                                        id="startTime"
                                        type="time"
                                        value={formData.start_time || ''}
                                        onChange={(e) => handleFieldChange('start_time', e.target.value)}
                                        required
                                    />
                                </div>
                                <div className='space-y-2'>
                                    <Label htmlFor="endTime">End Time *</Label>
                                    <Input
                                        id="endTime"
                                        type="time"
                                        value={formData.end_time || ''}
                                        onChange={(e) => handleFieldChange('end_time', e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className='grid grid-cols-2 gap-4'>
                                <div className='space-y-2'>
                                    <Label htmlFor="type">Appointment Type *</Label>
                                    <Select
                                        value={formData.appointment_type || ''}
                                        onValueChange={(value) => handleFieldChange('appointment_type', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select appointment type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {appointmentTypes.map((type) => (
                                                <SelectItem key={type.value} value={type.value}>
                                                    {type.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className='space-y-2'>
                                    <Label htmlFor="fee">Fee *</Label>
                                                                            <Input
                                            id="fee"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={formData.fee || ''}
                                            onChange={(e) => handleFieldChange('fee', e.target.value)}
                                            required
                                        />
                                </div>
                            </div>

                            <div className='space-y-2'>
                                <Label htmlFor="reason">Reason *</Label>
                                <Input
                                    id="reason"
                                    value={formData.reason || ''}
                                    onChange={(e) => handleFieldChange('reason', e.target.value)}
                                    required
                                />
                            </div>

                            <div className='space-y-2'>
                                <Label htmlFor="notes">Notes</Label>
                                <Textarea
                                    id="notes"
                                    value={formData.notes || ''}
                                    onChange={(e) => handleFieldChange('notes', e.target.value)}
                                    rows={3}
                                />
                            </div>
                        </div>

                        <DialogFooter className='flex justify-between'>
                            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                                <AlertDialogTrigger asChild>
                                    <Button type="button" variant="destructive">
                                        Delete Appointment
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This action cannot be undone. This will permanently delete the appointment.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={handleDelete}>
                                            Delete
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>

                            <div className='flex gap-2'>
                                <Button type="button" variant="outline" onClick={onClose}>
                                    Cancel
                                </Button>
                                <Button type="submit">
                                    Update Appointment
                                </Button>
                            </div>
                        </DialogFooter>
                    </DialogContent>
                </form>
            </Dialog>
        </>
    )
}
