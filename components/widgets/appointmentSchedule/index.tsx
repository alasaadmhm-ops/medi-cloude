'use client';

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { TabsList, TabsTrigger, Tabs, TabsContent } from '@/components/ui/tabs';
import { AppointmentScheduleProps, CreateAppointmentDialogState, Appointment } from './types';
import FlexScheduleGrid from './FlexScheduleGrid';
import CreateAppointmentDialog from './CreateAppointmentDialog';
import UpdateAppointmentDialog from './UpdateAppointmentDialog';
import AppointmentStatusDialog from './AppointmentStatusDialog';
import { appointmentsRepository, clinicsRepository, doctorsRepository } from '@/lib/repositories';
import CreateInvoiceDialog from '@/components/billing/CreateInvoiceDialog';
import { AppointmentApiResponse, CreateAppointmentData } from '@/types/appointments';
import { LoaderIcon } from 'lucide-react';
import moment from '@/lib/moment'
import { cn } from '@/lib/utils';

type AppointmentItem = {
    id: number;
    title: string;
}

const GroupedAppointmentSchedule = React.memo(function GroupedAppointmentSchedule({
    groupBy,
    groupList,
    className = '',
    appointments,
    onCreateAppointment,
    onAppointmentClick,
    loadingAppointments,
    selectedDate
}: {
    groupBy: 'clinics' | 'doctors'
    groupList: AppointmentItem[]
    className?: string
    appointments: AppointmentScheduleProps['appointments']
    onCreateAppointment: (columnId: number, columnType: 'clinics' | 'doctors', startTime: string, endTime: string) => void
    onAppointmentClick?: (appointment: Appointment) => void
    loadingAppointments: Set<string>
    selectedDate: Date
}) {
    return (
        <div className={className}>
            <FlexScheduleGrid
                groupList={groupList}
                appointments={appointments || []}
                groupBy={groupBy}
                onCreateAppointment={onCreateAppointment}
                onAppointmentClick={onAppointmentClick}
                loadingAppointments={loadingAppointments}
                selectedDate={selectedDate}
            />
        </div>
    );
});

interface AppointmentScheduleWithDateProps extends AppointmentScheduleProps {
    selectedDate?: Date;
    onDateChange?: (date: Date | undefined) => void;
}

function AppointmentSchedule({
    appointments: initialAppointments = [],
    onCreateAppointment = () => { },
    selectedDate: externalSelectedDate,
    onDateChange
}: AppointmentScheduleWithDateProps = {}) {
    const [dialogState, setDialogState] = useState<CreateAppointmentDialogState>({
        open: false
    });
    const [updateDialogState, setUpdateDialogState] = useState<{
        open: boolean;
        appointment: AppointmentApiResponse | null;
    }>({ open: false, appointment: null });
    const [statusDialogState, setStatusDialogState] = useState<{
        open: boolean;
        appointment: AppointmentApiResponse | null;
    }>({ open: false, appointment: null });
    const [invoiceDialogState, setInvoiceDialogState] = useState<{
        open: boolean;
        appointment: AppointmentApiResponse | null;
    }>({ open: false, appointment: null });

    const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments);
    const [clinicsData, setClinicsData] = useState<Array<{ id: number; title: string }>>([]);
    const [doctorsData, setDoctorsData] = useState<Array<{ id: number; title: string }>>([]);
    const [selectedDate, setSelectedDate] = useState<Date>(externalSelectedDate || new Date());
    const [isLoading, setIsLoading] = useState(false);

    // Add a loading state for each appointment
    const [loadingAppointments, setLoadingAppointments] = useState<Set<string>>(new Set());

    // Convert API response to UI format
    const convertApiAppointmentToUI = useCallback((apiAppointment: AppointmentApiResponse): Appointment => {
        return {
            id: apiAppointment.id.toString(),
            clinicId: apiAppointment.clinic_id,
            doctorId: apiAppointment.doctor_id,
            startTime: moment(apiAppointment.start_time).format('HH:mm'),
            endTime: moment(apiAppointment.end_time).format('HH:mm'),
            title: apiAppointment.reason,
            patientName: `${apiAppointment.patient.first_name} ${apiAppointment.patient.last_name}`,
            status: apiAppointment.status
        };
    }, []);

    // Load initial data
    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                // Load clinics and doctors
                const [clinicsData, doctorsData] = await Promise.all([
                    clinicsRepository.getAllClinics(),
                    doctorsRepository.getAllDoctors()
                ]);

                // Store raw data for ID mapping
                setClinicsData(clinicsData.map(c => ({ id: c.id, title: c.title })));
                setDoctorsData(doctorsData.map(d => ({ id: d.id, title: `${d.first_name} ${d.last_name}` })));

                // Load appointments for the selected date
                await loadAppointments(selectedDate);
            } catch (error) {
                console.error('Failed to load data:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, []);

    const loadAppointments = useCallback(async (date: Date, skipLoading = false) => {
        try {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const dateString = `${year}-${month}-${day}`;
            

            if (!skipLoading) setIsLoading(true);

            const apiAppointments = await appointmentsRepository.getAppointmentsByDate(dateString);
            const uiAppointments = apiAppointments.map(convertApiAppointmentToUI);
            setAppointments(uiAppointments);
        } catch (error) {
            console.error('Failed to load appointments:', error);
        } finally {
            if (!skipLoading) setIsLoading(false);
        }
    }, [convertApiAppointmentToUI]);

    // Handle external date changes
    useEffect(() => {
        if (externalSelectedDate && externalSelectedDate !== selectedDate) {
            setSelectedDate(externalSelectedDate);
        }
    }, [externalSelectedDate, selectedDate]);

    // Update appointments when date changes
    useEffect(() => {
        loadAppointments(selectedDate);
    }, [selectedDate, loadAppointments]);

    // Notify parent of date changes
    useEffect(() => {
        onDateChange?.(selectedDate);
    }, [selectedDate, onDateChange]);

    const handleCreatedAppointment = useCallback((newAppointment: AppointmentApiResponse) => {
        // Immediately add the new appointment to the UI for better UX
        const newUIAppointment = convertApiAppointmentToUI(newAppointment);
        setAppointments(prev => [...prev, newUIAppointment]);
        
        // Reload in the background to ensure data integrity
        loadAppointments(selectedDate, true);
    }, [selectedDate, loadAppointments, convertApiAppointmentToUI]);

    const handleCreateAppointment = useCallback((
        columnId: number,
        columnType: 'clinics' | 'doctors',
        startTime: string,
        endTime: string
    ) => {
        if (loadingAppointments.size > 0) return; // Disable if any appointment is loading
        setDialogState({
            open: true,
            columnId,
            columnType,
            startTime,
            endTime,
            date: selectedDate,
            availableClinics: clinicsData,
            availableDoctors: doctorsData
        });
    }, [clinicsData, doctorsData, selectedDate, loadingAppointments]);

    const handleCloseDialog = useCallback(() => {
        setDialogState({ open: false });
    }, []);

    const handleCloseUpdateDialog = useCallback(() => {
        setUpdateDialogState({ open: false, appointment: null });
    }, []);

    const handleCloseStatusDialog = useCallback(() => {
        setStatusDialogState({ open: false, appointment: null });
    }, []);

    // Update handleAppointmentClick to manage loading state
    const handleAppointmentClick = useCallback(async (appointment: Appointment) => {
        console.log('Appointment clicked:', appointment);
        setLoadingAppointments(prev => new Set(prev).add(appointment.id));
        try {
            // Fetch full appointment details from API
            const fullAppointment = await appointmentsRepository.getAppointment(parseInt(appointment.id));
            console.log('Full appointment data:', fullAppointment);
            setStatusDialogState({
                open: true,
                appointment: fullAppointment
            });
        } catch (error) {
            console.error('Failed to fetch appointment details:', error);
        } finally {
            setLoadingAppointments(prev => {
                const newSet = new Set(prev);
                newSet.delete(appointment.id);
                return newSet;
            });
        }
    }, []);

    const handleStatusUpdated = useCallback((updatedAppointment: AppointmentApiResponse) => {
        // Update the appointment in the local state without reloading all appointments
        const updatedUIAppointment = convertApiAppointmentToUI(updatedAppointment);
        setAppointments(prev => 
            prev.map(appointment => 
                appointment.id === updatedUIAppointment.id ? updatedUIAppointment : appointment
            )
        );
    }, [convertApiAppointmentToUI]);

    const handleMoreOptions = useCallback(() => {
        const appointment = statusDialogState.appointment;
        if (appointment) {
            setUpdateDialogState({
                open: true,
                appointment
            });
        }
    }, [statusDialogState.appointment]);

    const handleInvoice = useCallback(() => {
        const appointment = statusDialogState.appointment;
        if (appointment) {
            setInvoiceDialogState({
                open: true,
                appointment
            });
        }
    }, [statusDialogState.appointment]);

    const handleInvoiceSuccess = useCallback((invoice: any) => {
        console.log('Invoice created:', invoice);
        setInvoiceDialogState({ open: false, appointment: null });
    }, []);

    const [isUpdating, setIsUpdating] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleUpdateAppointment = useCallback(async (id: number, data: Partial<CreateAppointmentData>) => {
        try {
            setIsUpdating(true);
            await appointmentsRepository.updateAppointment(id, data);
            await loadAppointments(selectedDate);
            handleCloseUpdateDialog();
        } catch (error) {
            console.error('Failed to update appointment:', error);
        } finally {
            setIsUpdating(false);
        }
    }, [loadAppointments, selectedDate, handleCloseUpdateDialog]);

    const handleDeleteAppointment = useCallback(async (id: number) => {
        try {
            setIsDeleting(true);
            await appointmentsRepository.deleteAppointment(id);
            await loadAppointments(selectedDate);
            handleCloseUpdateDialog();
        } catch (error) {
            console.error('Failed to delete appointment:', error);
        } finally {
            setIsDeleting(false);
        }
    }, [loadAppointments, selectedDate, handleCloseUpdateDialog]);

    const clinicData = useMemo(() => {
        return clinicsData.map(c => ({ id: c.id, title: c.title }));
    }, [clinicsData]);

    const doctorData = useMemo(() => {
        return doctorsData.map(d => ({ id: d.id, title: d.title }));
    }, [doctorsData]);

    if (isLoading) {
        return (
            <div className="w-full border border-border text-border rounded-md space-y-4 flex items-center justify-center h-96">
                <LoaderIcon className="size-8 animate-spin" />
            </div>
        );
    }

    return (
        <div className="w-full space-y-4">
            <Tabs defaultValue="clinics">
                <TabsList className='translate-z-0'>
                    <TabsTrigger value="clinics">Clinics</TabsTrigger>
                    <TabsTrigger value="doctors">Doctors</TabsTrigger>
                </TabsList>
                <TabsContent value="clinics">
                    <GroupedAppointmentSchedule
                        groupBy="clinics"
                        groupList={clinicData}
                        appointments={appointments}
                        onCreateAppointment={handleCreateAppointment}
                        onAppointmentClick={handleAppointmentClick}
                        loadingAppointments={loadingAppointments}
                        selectedDate={selectedDate}
                    />
                </TabsContent>
                <TabsContent value="doctors">
                    <GroupedAppointmentSchedule
                        groupBy="doctors"
                        groupList={doctorData}
                        appointments={appointments}
                        onCreateAppointment={handleCreateAppointment}
                        onAppointmentClick={handleAppointmentClick}
                        loadingAppointments={loadingAppointments}
                        selectedDate={selectedDate}
                    />
                </TabsContent>
            </Tabs>

            <CreateAppointmentDialog
                state={dialogState}
                onClose={handleCloseDialog}
                onCreatedAppointment={handleCreatedAppointment}
            />

            <UpdateAppointmentDialog
                appointment={updateDialogState.appointment}
                open={updateDialogState.open}
                onClose={handleCloseUpdateDialog}
                onUpdate={handleUpdateAppointment}
                onDelete={handleDeleteAppointment}
                isUpdating={isUpdating}
                isDeleting={isDeleting}
            />

            <AppointmentStatusDialog
                appointment={statusDialogState.appointment}
                open={statusDialogState.open}
                onClose={handleCloseStatusDialog}
                onStatusUpdated={handleStatusUpdated}
                onMoreOptions={handleMoreOptions}
                onInvoice={handleInvoice}
            />

            <CreateInvoiceDialog
                appointment={invoiceDialogState.appointment}
                open={invoiceDialogState.open}
                onClose={() => setInvoiceDialogState({ open: false, appointment: null })}
                onSuccess={handleInvoiceSuccess}
            />
        </div>
    )
}

export default AppointmentSchedule;

// Export types and dummy data for external use
export type { Appointment, AppointmentScheduleProps } from './types';

// Also export the DaySelect component for external use
export { default as DaySelect } from './DaySelect';
