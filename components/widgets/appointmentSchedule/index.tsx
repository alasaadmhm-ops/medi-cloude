'use client';

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { TabsList, TabsTrigger, Tabs, TabsContent } from '@/components/ui/tabs';
import { AppointmentScheduleProps, CreateAppointmentDialogState, Appointment } from './types';
import { dummyClinics, dummyDoctors } from './constants';
import FlexScheduleGrid from './FlexScheduleGrid';
import CreateAppointmentDialog from './CreateAppointmentDialog';
import UpdateAppointmentDialog from './UpdateAppointmentDialog';
import { appointmentsRepository, clinicsRepository, doctorsRepository } from '@/lib/repositories';
import { AppointmentApiResponse, CreateAppointmentData } from '@/types/appointments';
import { LoaderIcon } from 'lucide-react';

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
    onAppointmentClick
}: {
    groupBy: 'clinics' | 'doctors'
    groupList: AppointmentItem[]
    className?: string
    appointments: AppointmentScheduleProps['appointments']
    onCreateAppointment: (columnId: number, columnType: 'clinics' | 'doctors', startTime: string, endTime: string) => void
    onAppointmentClick?: (appointment: Appointment) => void
}) {
    return (
        <div className={className}>
            <FlexScheduleGrid
                groupList={groupList}
                appointments={appointments || []}
                groupBy={groupBy}
                onCreateAppointment={onCreateAppointment}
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

    const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments);
    const [clinicsData, setClinicsData] = useState<Array<{ id: number; title: string }>>([]);
    const [doctorsData, setDoctorsData] = useState<Array<{ id: number; title: string }>>([]);
    const [selectedDate, setSelectedDate] = useState<Date>(externalSelectedDate || new Date());
    const [isLoading, setIsLoading] = useState(false);

    // Convert API response to UI format
    const convertApiAppointmentToUI = useCallback((apiAppointment: AppointmentApiResponse): Appointment => {
        return {
            id: apiAppointment.id.toString(),
            clinicId: apiAppointment.clinic_id,
            doctorId: apiAppointment.doctor_id,
            startTime: apiAppointment.start_time,
            endTime: apiAppointment.end_time,
            title: apiAppointment.reason,
            patientName: `${apiAppointment.patient.first_name} ${apiAppointment.patient.last_name}`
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

    // Load appointments for a specific date
    const loadAppointments = useCallback(async (date: Date) => {
        try {
            // Format date as YYYY-MM-DD for the API
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const dateString = `${year}-${month}-${day}`;

            setIsLoading(true);

            const apiAppointments = await appointmentsRepository.getAppointmentsByDate(dateString);
            const uiAppointments = apiAppointments.map(convertApiAppointmentToUI);
            setAppointments(uiAppointments);
        } catch (error) {
            console.error('Failed to load appointments:', error);
        } finally {
            setIsLoading(false);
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

    const handleCreatedAppointment = useCallback(() => {
        loadAppointments(selectedDate);
    }, [selectedDate, loadAppointments]);

    const handleCreateAppointment = useCallback((
        columnId: number,
        columnType: 'clinics' | 'doctors',
        startTime: string,
        endTime: string
    ) => {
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
    }, [clinicsData, doctorsData, selectedDate]);

    const handleCloseDialog = useCallback(() => {
        setDialogState({ open: false });
    }, []);

    const handleCloseUpdateDialog = useCallback(() => {
        setUpdateDialogState({ open: false, appointment: null });
    }, []);

    const handleAppointmentClick = useCallback(async (appointment: Appointment) => {
        console.log('Appointment clicked:', appointment);
        try {
            // Fetch full appointment details from API
            const fullAppointment = await appointmentsRepository.getAppointment(parseInt(appointment.id));
            console.log('Full appointment data:', fullAppointment);
            setUpdateDialogState({
                open: true,
                appointment: fullAppointment
            });
        } catch (error) {
            console.error('Failed to fetch appointment details:', error);
        }
    }, []);

    const handleUpdateAppointment = useCallback(async (id: number, data: Partial<CreateAppointmentData>) => {
        try {
            await appointmentsRepository.updateAppointment(id, data);

            // Reload appointments
            await loadAppointments(selectedDate);

            console.log('Appointment updated successfully');

            handleCloseUpdateDialog();
        } catch (error) {
            console.error('Failed to update appointment:', error);
        }
    }, [loadAppointments, selectedDate, handleCloseUpdateDialog]);

    const handleDeleteAppointment = useCallback(async (id: number) => {
        try {
            await appointmentsRepository.deleteAppointment(id);

            // Reload appointments
            await loadAppointments(selectedDate);

            console.log('Appointment deleted successfully');

            handleCloseUpdateDialog();
        } catch (error) {
            console.error('Failed to delete appointment:', error);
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
            <Tabs defaultValue="clinics" className="w-full">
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
                    />
                </TabsContent>
                <TabsContent value="doctors">
                    <GroupedAppointmentSchedule
                        groupBy="doctors"
                        groupList={doctorData}
                        appointments={appointments}
                        onCreateAppointment={handleCreateAppointment}
                        onAppointmentClick={handleAppointmentClick}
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
            />
        </div>
    )
}

export default AppointmentSchedule;

// Export types and dummy data for external use
export type { Appointment, AppointmentScheduleProps } from './types';

// Also export the DaySelect component for external use
export { default as DaySelect } from './DaySelect';
