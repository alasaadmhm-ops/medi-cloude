import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import PatientSelect from '@/components/form/patientSelect'
import DoctorSelect from '@/components/form/doctorSelect'
import ClinicSelect from '@/components/form/clinicSelect'
import { useTranslations } from 'next-intl'
import React, { useState, useEffect, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { AppointmentApiResponse, CreateAppointmentData } from '@/types/appointments'
import moment from '@/lib/moment'
import { cn } from '@/lib/utils'

interface UpdateAppointmentDialogProps {
    appointment: AppointmentApiResponse | null
    open: boolean
    onClose: () => void
    onUpdate: (id: number, data: Partial<CreateAppointmentData>) => void
    onDelete: (id: number) => void
    isUpdating: boolean
    isDeleting: boolean
}

const appointmentTypes = [
    { value: 'consultation', labelKey: 'appointment_types.consultation' },
    { value: 'follow_up', labelKey: 'appointment_types.follow_up' },
    { value: 'emergency', labelKey: 'appointment_types.emergency' },
    { value: 'routine_checkup', labelKey: 'appointment_types.routine_checkup' }
] as const

// Yup validation schema factory function
const getAppointmentSchema = (t: (key: string) => string) => yup.object({
    patient_id: yup.number().required(t('validation.patient_required')).positive(t('validation.patient_required')),
    doctor_id: yup.number().required(t('validation.doctor_required')).positive(t('validation.doctor_required')),
    clinic_id: yup.number().transform((value, originalValue) => {
        return originalValue === '' || originalValue === null || originalValue === undefined ? undefined : value
    }).positive(t('validation.valid_clinic')).optional(),
    appointment_date: yup.string().required(t('validation.date_required')),
    start_time: yup.string().required(t('validation.start_time_required')),
    end_time: yup.string().required(t('validation.end_time_required')),
    appointment_type: yup.string()
        .oneOf(['consultation', 'follow_up', 'emergency', 'routine_checkup'] as const)
        .required(t('validation.type_required')),
    notes: yup.string().default(''),
}).required()

type AppointmentFormData = {
    patient_id: number
    doctor_id: number
    clinic_id?: number
    appointment_date: string
    start_time: string
    end_time: string
    appointment_type: 'consultation' | 'follow_up' | 'emergency' | 'routine_checkup'
    notes?: string
}

export default function UpdateAppointmentDialog({
    appointment,
    open,
    onClose,
    onUpdate,
    onDelete,
    isUpdating,
    isDeleting
}: UpdateAppointmentDialogProps) {
    const t = useTranslations('appointmentSchedule')
    const tCommon = useTranslations('common')
    const [showDeleteDialog, setShowDeleteDialog] = useState(false)

    // Initialize form with React Hook Form
    const form = useForm<AppointmentFormData>({
        resolver: yupResolver(getAppointmentSchema(t)) as any,
        defaultValues: {
            appointment_type: 'consultation',
            appointment_date: '',
            start_time: '',
            end_time: '',
            notes: '',
        },
    })

    // Reset and update form when dialog opens or appointment changes
    useEffect(() => {
        if (!open) {
            form.reset({
                appointment_type: 'consultation',
                appointment_date: '',
                start_time: '',
                end_time: '',
                notes: '',
            })
        } else if (appointment && open) {
            form.reset({
                patient_id: appointment.patient_id,
                doctor_id: appointment.doctor_id,
                clinic_id: appointment.clinic_id,
                appointment_date: moment(appointment.appointment_date).format('YYYY-MM-DD'),
                start_time: moment(appointment.start_time).format('HH:mm'),
                end_time: moment(appointment.end_time).format('HH:mm'),
                appointment_type: appointment.appointment_type,
                notes: appointment.notes || '',
            })
        }
    }, [appointment, open, form])

    const onSubmit = useCallback(async (data: AppointmentFormData) => {
        if (appointment) {
            const updateData: Partial<CreateAppointmentData> = {
                patient_id: data.patient_id,
                doctor_id: data.doctor_id,
                ...(data.clinic_id && { clinic_id: data.clinic_id }),
                appointment_date: data.appointment_date,
                start_time: data.start_time,
                end_time: data.end_time,
                appointment_type: data.appointment_type,
                notes: data.notes || '',
            }
            onUpdate(appointment.id, updateData)
        }
    }, [appointment, onUpdate])

    const handleClose = useCallback(() => {
        if (!form.formState.isSubmitting && !isUpdating && !isDeleting) {
            form.reset()
            onClose()
        }
    }, [form, onClose, isUpdating, isDeleting])

    const handleDelete = useCallback(() => {
        if (appointment) {
            onDelete(appointment.id)
            setShowDeleteDialog(false)
        }
    }, [appointment, onDelete])

    if (!appointment) return null

    return (
        <>
            <Dialog open={open} onOpenChange={(open) => !open && handleClose()}>
                <DialogContent className='sm:max-w-3xl max-h-[90vh] overflow-y-auto'>
                    <DialogHeader>
                        <DialogTitle>{t('update_appointment')}</DialogTitle>
                        <DialogDescription>
                            {t('modify_details')}
                        </DialogDescription>
                    </DialogHeader>

                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

                            {/* Clinic Field */}
                            <FormField
                                control={form.control}
                                name="clinic_id"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t('clinic')}</FormLabel>
                                        <FormControl>
                                            <ClinicSelect
                                                value={field.value?.toString() || ''}
                                                multiple={false}
                                                onChange={(value) => {
                                                    field.onChange(value ? parseInt(value as string) : undefined)
                                                }}
                                                className='w-full'
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Date and Time Fields */}
                            <div className='grid grid-cols-3 gap-4'>
                                <FormField
                                    control={form.control}
                                    name="appointment_date"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t('date')} *</FormLabel>
                                            <FormControl>
                                                <Input
                                                    {...field}
                                                    type="date"
                                                    disabled={isUpdating || isDeleting}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="start_time"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t('start_time')} *</FormLabel>
                                            <FormControl>
                                                <Input
                                                    {...field}
                                                    type="time"
                                                    disabled={isUpdating || isDeleting}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="end_time"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t('end_time')} *</FormLabel>
                                            <FormControl>
                                                <Input
                                                    {...field}
                                                    type="time"
                                                    disabled={isUpdating || isDeleting}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            {/* Patient Field */}
                            <FormField
                                control={form.control}
                                name="patient_id"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t('patient')} *</FormLabel>
                                        <FormControl>
                                            <PatientSelect
                                                value={field.value?.toString() || ''}
                                                onChange={(value) => {
                                                    field.onChange(parseInt(value))
                                                }}
                                                className='w-full'
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Doctor Field */}
                            <FormField
                                control={form.control}
                                name="doctor_id"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t('doctor')} *</FormLabel>
                                        <FormControl>
                                            <DoctorSelect
                                                value={field.value?.toString() || ''}
                                                onChange={(value) => {
                                                    field.onChange(parseInt(value))
                                                }}
                                                className='w-full'
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Appointment Type Field */}
                            <FormField
                                control={form.control}
                                name="appointment_type"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t('appointment_type')} *</FormLabel>
                                        <Select
                                            onValueChange={field.onChange}
                                            defaultValue={field.value}
                                            value={field.value}
                                            disabled={isUpdating || isDeleting}
                                        >
                                            <FormControl>
                                                <SelectTrigger className='w-full'>
                                                    <SelectValue placeholder={t('select_appointment_type')} />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {appointmentTypes.map((type) => (
                                                    <SelectItem key={type.value} value={type.value}>
                                                        {t(type.labelKey)}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Notes Field */}
                            <FormField
                                control={form.control}
                                name="notes"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t('notes')}</FormLabel>
                                        <FormControl>
                                            <Textarea
                                                {...field}
                                                rows={3}
                                                placeholder={t('notes_placeholder')}
                                                disabled={isUpdating || isDeleting}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <DialogFooter className='flex justify-between pt-4'>
                                <Button 
                                    type="button" 
                                    variant="outline" 
                                    onClick={handleClose}
                                    disabled={isUpdating || isDeleting}
                                >
                                    {tCommon('cancel')}
                                </Button>
                                <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                                    <AlertDialogTrigger asChild>
                                        <Button type="button" variant="destructive" disabled={isDeleting || isUpdating}>
                                            {isDeleting ? t('deleting') : t('delete_appointment')}
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>{t('delete_confirmation')}</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                {t('delete_description')}
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>{tCommon('cancel')}</AlertDialogCancel>
                                            <AlertDialogAction onClick={handleDelete}>
                                                {tCommon('delete')}
                                            </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>

                                <Button type="submit" disabled={isDeleting || isUpdating}>
                                    {isUpdating ? (
                                        <span className="flex items-center gap-2">
                                            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                                            </svg>
                                            {t('updating')}
                                        </span>
                                    ) : (
                                        t('update_appointment')
                                    )}
                                </Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>
        </>
    )
}
