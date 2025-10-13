import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import React, { useCallback, useMemo, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { toast } from 'sonner'

import { useTranslations } from 'next-intl';
import PatientSelect from '@/components/form/patientSelect';
import DoctorSelect from '@/components/form/doctorSelect';
import ClinicSelect from '@/components/form/clinicSelect';
import { Appointment, CreateAppointmentDialogState } from './types';
import { CreateAppointmentData, AppointmentApiResponse } from '@/types/appointments';
import { appointmentsRepository } from '@/lib/repositories/appointments.repository'
import { cn } from '@/lib/utils'

interface CreateAppointmentDialogProps {
    state: CreateAppointmentDialogState;
    onClose: () => void;
    onCreatedAppointment: (newAppointment: AppointmentApiResponse) => void;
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

export default function CreateAppointmentDialog(props: CreateAppointmentDialogProps) {
    const t = useTranslations('appointmentSchedule');
    const tCommon = useTranslations('common');

    const appointmentInfo = useMemo(() => {
        if (!props.state.open) return null;

        const date = props.state.date || new Date()
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')

        return {
            location: props.state.columnId || 0,
            locationType: props.state.columnType || 'clinics',
            startTime: props.state.startTime || '',
            endTime: props.state.endTime || '',
            date: date,
            formattedDate: `${year}-${month}-${day}`
        };
    }, [props.state]);

    // Initialize form
    const form = useForm<AppointmentFormData>({
        resolver: yupResolver(getAppointmentSchema(t)) as any,
        defaultValues: {
            appointment_type: 'consultation',
            appointment_date: appointmentInfo?.formattedDate || '',
            start_time: appointmentInfo?.startTime || '',
            end_time: appointmentInfo?.endTime || '',
            notes: '',
        },
    })

    // Reset and update form when dialog opens or appointment info changes
    useEffect(() => {
        if (!props.state.open) {
            form.reset({
                appointment_type: 'consultation',
                appointment_date: '',
                start_time: '',
                end_time: '',
                notes: '',
            })
        } else if (appointmentInfo) {
            const defaultValues: Partial<AppointmentFormData> = {
                appointment_type: 'consultation',
                appointment_date: appointmentInfo.formattedDate,
                start_time: appointmentInfo.startTime,
                end_time: appointmentInfo.endTime,
                notes: '',
            }

            // Pre-fill clinic or doctor based on the column clicked
            if (appointmentInfo.locationType === 'clinics' && appointmentInfo.location) {
                defaultValues.clinic_id = appointmentInfo.location
            } else if (appointmentInfo.locationType === 'doctors' && appointmentInfo.location) {
                defaultValues.doctor_id = appointmentInfo.location
            }

            form.reset(defaultValues)
        }
    }, [props.state.open, appointmentInfo, form])

    const onSubmit = useCallback(async (data: AppointmentFormData) => {
        try {
            const appointmentData: CreateAppointmentData = {
                patient_id: data.patient_id,
                doctor_id: data.doctor_id,
                ...(data.clinic_id && { clinic_id: data.clinic_id }),
                appointment_date: data.appointment_date,
                start_time: data.start_time,
                end_time: data.end_time,
                appointment_type: data.appointment_type,
                notes: data.notes || '',
            }

            const newAppointment = await appointmentsRepository.createAppointment(appointmentData)
            toast.success(t('created_successfully'))
            props.onCreatedAppointment(newAppointment)
            form.reset()
            props.onClose()
        } catch (error: any) {
            console.error('Failed to create appointment:', error)
            toast.error(error?.message || t('failed_to_create'))
        }
    }, [props, form])
    const handleClose = useCallback(() => {
        if (!form.formState.isSubmitting) {
            form.reset()
            props.onClose()
        }
    }, [form, props])

    if (!appointmentInfo) return null;

    return (
        <Dialog open={props.state.open} onOpenChange={(open) => !open && handleClose()}>
            <DialogContent className='sm:max-w-3xl max-h-[90vh] overflow-y-auto'>
                <DialogHeader>
                    <DialogTitle>
                        {t('create_appointment')}
                    </DialogTitle>
                    <DialogDescription>
                        {t('create_a_new_appointment')}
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
                                            className={cn('w-full', appointmentInfo.locationType === 'clinics' ? 'bg-muted' : '')}
                                            options={appointmentInfo.locationType === 'clinics' ? props.state.availableClinics : undefined}
                                            disabled={appointmentInfo.locationType === 'clinics'}
                                            dontFetch={appointmentInfo.locationType === 'clinics'}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Date and Time Fields (Read-only) */}
                        <div className='grid grid-cols-3 gap-4'>
                            <FormField
                                control={form.control}
                                name="appointment_date"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t('date')}</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                value={appointmentInfo.date.toLocaleDateString()}
                                                readOnly
                                                className="bg-muted"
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
                                        <FormLabel>{t('start_time')}</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                readOnly
                                                className="bg-muted"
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
                                        <FormLabel>{t('end_time')}</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                readOnly
                                                className="bg-muted"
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
                                            options={appointmentInfo.locationType === 'doctors' ? props.state.availableDoctors : undefined}
                                            disabled={appointmentInfo.locationType === 'doctors'}
                                            dontFetch={appointmentInfo.locationType === 'doctors'}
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
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <DialogFooter className='mt-8'>
                            <Button type="button" variant="outline" onClick={handleClose} disabled={form.formState.isSubmitting}>
                                {tCommon('cancel')}
                            </Button>
                            <Button type="submit" disabled={form.formState.isSubmitting}>
                                {form.formState.isSubmitting ? (
                                    <span className="flex items-center gap-2">
                                        <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                                        </svg>
                                        {t('creating')}
                                    </span>
                                ) : (
                                    t('add')
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
