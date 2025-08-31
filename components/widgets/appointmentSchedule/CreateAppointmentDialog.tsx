import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import React, { useCallback, useMemo, useState } from 'react'

import { useTranslations } from 'next-intl';
import PatientSelect from '@/components/form/patientSelect';
import DoctorSelect from '@/components/form/doctorSelect';
import ClinicSelect from '@/components/form/clinicSelect';
import { Appointment, CreateAppointmentDialogState } from './types';
import { CreateAppointmentData, AppointmentApiResponse } from '@/types/appointments';
import { appointmentsRepository } from '@/lib/repositories/appointments.repository'
import ProcedureTypeSelect from '@/components/form/procedureTypeSelect';
import { cn } from '@/lib/utils'
import ProcedureSelect from '@/components/form/procedureSelect'

interface CreateAppointmentDialogProps {
    state: CreateAppointmentDialogState;
    onClose: () => void;
    onCreatedAppointment: (newAppointment: AppointmentApiResponse) => void;
}

const appointmentTypes = [
    { value: 'consultation', label: 'Consultation' },
    { value: 'follow_up', label: 'Follow Up' },
    { value: 'emergency', label: 'Emergency' },
    { value: 'routine_checkup', label: 'Routine Checkup' }
]

export default function CreateAppointmentDialog(props: CreateAppointmentDialogProps) {
    const t = useTranslations('appointmentSchedule');
    const [formData, setFormData] = useState<Partial<CreateAppointmentData>>({
        appointment_type: 'consultation',
        fee: 0,
        procedure_id: undefined
    })

    const [loading, setLoading] = useState(false);

    const appointmentInfo = useMemo(() => {
        if (!props.state.open) return null;

        return {
            location: props.state.columnId || 0,
            locationType: props.state.columnType || 'clinics',
            startTime: props.state.startTime || '',
            endTime: props.state.endTime || '',
            date: props.state.date || new Date()
        };
    }, [props.state]);


    const handleDialogSubmit = useCallback(async (appointmentData: CreateAppointmentData) => {
        try {
            setLoading(true);
            const newAppointment = await appointmentsRepository.createAppointment(appointmentData);
            props.onCreatedAppointment(newAppointment);
            props.onClose();
        } catch (error) {
            console.error('Failed to create appointment:', error);
        } finally {
            setLoading(false);
        }
    }, [props.state.date, props.onClose, props.onCreatedAppointment]);




    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('Form submitted with data:', formData);
        console.log('Appointment info:', appointmentInfo);

        if (!appointmentInfo) {
            console.error('Missing appointment info');
            return;
        }

        if (!formData.patient_id || !formData.doctor_id || !formData.clinic_id || !formData.reason) {
            console.error('Missing required fields:', {
                patient_id: formData.patient_id,
                doctor_id: formData.doctor_id,
                clinic_id: formData.clinic_id,
                reason: formData.reason
            });
            return;
        }

        const appointmentData: CreateAppointmentData = {
            patient_id: formData.patient_id,
            doctor_id: formData.doctor_id,
            clinic_id: formData.clinic_id,
            appointment_date: (() => {
                const year = appointmentInfo.date.getFullYear();
                const month = String(appointmentInfo.date.getMonth() + 1).padStart(2, '0');
                const day = String(appointmentInfo.date.getDate()).padStart(2, '0');
                return `${year}-${month}-${day}`;
            })(),
            start_time: appointmentInfo.startTime,
            end_time: appointmentInfo.endTime,
            appointment_type: formData.appointment_type || 'consultation',
            reason: formData.reason,
            notes: formData.notes || '',
            fee: formData.fee || 0,
            procedure_id: formData.procedure_id || null
        };

        handleDialogSubmit(appointmentData);
    };

    // Reset form data when dialog closes or when dialog state changes
    React.useEffect(() => {
        if (!props.state.open) {
            setFormData({
                appointment_type: 'consultation',
                fee: 0,
                procedure_id: undefined,
            });
        } else if (appointmentInfo) {
            // Pre-fill clinic or doctor based on the column clicked
            const updatedFormData: Partial<CreateAppointmentData> = {
                appointment_type: 'consultation',
                fee: 0,
                procedure_id: undefined
            };

            if (appointmentInfo.locationType === 'clinics' && appointmentInfo.location) {
                updatedFormData.clinic_id = appointmentInfo.location;
            } else if (appointmentInfo.locationType === 'doctors' && appointmentInfo.location) {
                updatedFormData.doctor_id = appointmentInfo.location;
            }

            setFormData(updatedFormData);
        }
    }, [props.state.open, appointmentInfo]);

    const handleFieldChange = (field: keyof CreateAppointmentData, value: any) => {
        console.log('Field changed:', field, '=', value);
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    if (!appointmentInfo) return null;

    return (
        <Dialog open={props.state.open} onOpenChange={(open) => !open && props.onClose()}>
            <DialogContent className='sm:max-w-3xl max-h-[90vh] overflow-y-auto'>
                <DialogTitle>
                    {t('create_appointment')}
                </DialogTitle>
                <DialogDescription>
                    {t('create_a_new_appointment')}
                </DialogDescription>
                <form onSubmit={handleSubmit}>

                    <div className='space-y-4'>
                        <div className='space-y-2'>
                            <Label htmlFor="clinic">Clinic *</Label>
                            <ClinicSelect
                                value={formData.clinic_id?.toString() || ''}
                                multiple={false}
                                onChange={(value) => {
                                    console.log('Clinic selected:', value);
                                    handleFieldChange('clinic_id', parseInt(value as string));
                                }}
                                className={cn('w-full', appointmentInfo.locationType === 'clinics' ? 'bg-muted' : '')}
                                options={appointmentInfo.locationType === 'clinics' ? props.state.availableClinics : undefined}
                                disabled={appointmentInfo.locationType === 'clinics'}
                                dontFetch={appointmentInfo.locationType === 'clinics'}
                            />
                        </div>

                        <div className='grid grid-cols-3 gap-4'>
                            <div className='space-y-2'>
                                <Label htmlFor="date">Date</Label>
                                <Input
                                    id="date"
                                    value={appointmentInfo.date.toLocaleDateString()}
                                    readOnly
                                    className="bg-muted"
                                />
                            </div>
                            <div className='space-y-2'>
                                <Label htmlFor="startTime">Start Time</Label>
                                <Input
                                    id="startTime"
                                    value={appointmentInfo.startTime}
                                    readOnly
                                    className="bg-muted"
                                />
                            </div>
                            <div className='space-y-2'>
                                <Label htmlFor="endTime">End Time</Label>
                                <Input
                                    id="endTime"
                                    value={appointmentInfo.endTime}
                                    readOnly
                                    className="bg-muted"
                                />
                            </div>
                        </div>

                        <div className='space-y-2'>
                            <Label htmlFor="patient">Patient *</Label>
                            <PatientSelect
                                value={formData.patient_id?.toString() || ''}
                                onChange={(value) => {
                                    console.log('Patient selected:', value);
                                    handleFieldChange('patient_id', parseInt(value));
                                }}
                                className='w-full'
                            />
                        </div>
                        <div className='space-y-2'>
                            <Label htmlFor="doctor">Doctor *</Label>
                            <DoctorSelect
                                value={formData.doctor_id?.toString() || ''}
                                onChange={(value) => {
                                    console.log('Doctor selected:', value);
                                    handleFieldChange('doctor_id', parseInt(value));
                                }}
                                className='w-full'
                                options={appointmentInfo.locationType === 'doctors' ? props.state.availableDoctors : undefined}
                                disabled={appointmentInfo.locationType === 'doctors'}
                                dontFetch={appointmentInfo.locationType === 'doctors'}
                            />
                        </div>

                        <div className='space-y-2'>
                            <Label htmlFor="type">Appointment Type *</Label>
                            <Select
                                value={formData.appointment_type || ''}
                                onValueChange={(value) => handleFieldChange('appointment_type', value)}
                            >
                                <SelectTrigger className='w-full'>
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

                        <div className='grid grid-cols-2 gap-4'>
                            <div className='space-y-2'>
                                <Label htmlFor="procedure">Procedure</Label>
                                <ProcedureSelect
                                    value={formData.procedure_id ?? null}
                                    onChange={(value) => {
                                        const procedure = Array.isArray(value) ? null : value;
                                        handleFieldChange('procedure_id', procedure?.id ?? null);
                                        handleFieldChange('fee', parseFloat(procedure?.est_cost || '0'));
                                    }}
                                    placeholder="No Procedure"
                                    className='w-full'
                                    multiple={false}
                                />
                            </div>
                            <div className='space-y-2'>
                                <Label htmlFor="fee">Fee *</Label>
                                <Input
                                    id="fee"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={formData.fee || ''}
                                    onChange={(e) => handleFieldChange('fee', parseFloat(e.target.value))}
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

                    <DialogFooter className='mt-8'>
                        <Button type="button" variant="outline" onClick={props.onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path></svg>
                                    {t('add')}
                                </span>
                            ) : (
                                t('add')
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
