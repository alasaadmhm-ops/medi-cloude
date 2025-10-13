'use client';

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { TabsList, TabsTrigger, Tabs, TabsContent } from '@/components/ui/tabs';
import { AppointmentScheduleProps, CreateAppointmentDialogState, Appointment } from './types';
import FlexScheduleGrid from './FlexScheduleGrid';
import CreateAppointmentDialog from './CreateAppointmentDialog';
import UpdateAppointmentDialog from './UpdateAppointmentDialog';
import AppointmentStatusDialog from './AppointmentStatusDialog';
import { appointmentsRepository, clinicsRepository, doctorsRepository, visitsRepository } from '@/lib/repositories';
import CreateInvoiceDialog from '@/components/billing/CreateInvoiceDialog';
import { AppointmentApiResponse, CreateAppointmentData } from '@/types/appointments';
import { Visit } from '@/types/visits';
import { LoaderIcon } from 'lucide-react';
import moment from '@/lib/moment'
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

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
    const t = useTranslations('appointmentSchedule');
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
        visit: Visit | null;
    }>({ open: false, visit: null });

    const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments);
    const [clinicsData, setClinicsData] = useState<Array<{ id: number; title: string }>>([]);
    const [doctorsData, setDoctorsData] = useState<Array<{ id: number; title: string }>>([]);
    const [selectedDate, setSelectedDate] = useState<Date>(externalSelectedDate || new Date());
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingVisit, setIsLoadingVisit] = useState(false);

    const [loadingAppointments, setLoadingAppointments] = useState<Set<string>>(new Set());

    const convertApiAppointmentToUI = useCallback((apiAppointment: AppointmentApiResponse): Appointment => {
        return {
            id: apiAppointment.id.toString(),
            clinicId: apiAppointment.clinic_id,
            doctorId: apiAppointment.doctor_id,
            startTime: moment(apiAppointment.start_time).format('HH:mm'),
            endTime: moment(apiAppointment.end_time).format('HH:mm'),
            title: apiAppointment.reason,
            patientName: `${apiAppointment.patient.first_name} ${apiAppointment.patient.last_name || ''}`,
            status: apiAppointment.status
        };
    }, []);

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                const [clinicsData, doctorsData] = await Promise.all([
                    clinicsRepository.getAllClinics(),
                    doctorsRepository.getAllDoctors()
                ]);

                setClinicsData(clinicsData.map(c => ({ id: c.id, title: c.title })));
                setDoctorsData(doctorsData.map(d => ({ id: d.id, title: `${d.first_name} ${d.last_name || ''}` })));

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

    useEffect(() => {
        if (externalSelectedDate && externalSelectedDate !== selectedDate) {
            setSelectedDate(externalSelectedDate);
        }
    }, [externalSelectedDate, selectedDate]);

    useEffect(() => {
        loadAppointments(selectedDate);
    }, [selectedDate, loadAppointments]);

    useEffect(() => {
        onDateChange?.(selectedDate);
    }, [selectedDate, onDateChange]);

    const handleCreatedAppointment = useCallback((newAppointment: AppointmentApiResponse) => {
        const newUIAppointment = convertApiAppointmentToUI(newAppointment);
        setAppointments(prev => [...prev, newUIAppointment]);

        loadAppointments(selectedDate, true);
    }, [selectedDate, loadAppointments, convertApiAppointmentToUI]);

    const handleCreateAppointment = useCallback((
        columnId: number,
        columnType: 'clinics' | 'doctors',
        startTime: string,
        endTime: string
    ) => {
        if (loadingAppointments.size > 0) return;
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

    const handleAppointmentClick = useCallback(async (appointment: Appointment) => {
        setLoadingAppointments(prev => new Set(prev).add(appointment.id));
        try {
            const fullAppointment = await appointmentsRepository.getAppointment(parseInt(appointment.id));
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

    const handleInvoice = useCallback(async (appointment: AppointmentApiResponse) => {
        if (!appointment) return;

        try {
            setIsLoadingVisit(true)
            if (!appointment.visit?.id) {
                toast.error(t('no_visit_found'));
                return;
            }

            const visit = await visitsRepository.getVisitById(appointment.visit.id);

            setInvoiceDialogState({
                open: true,
                visit: visit
            });
        } catch (error) {
            console.error('Failed to fetch visit:', error);
            toast.error(t('failed_to_fetch_visit'));
        } finally {
            setIsLoadingVisit(false)
        }
    }, [t]);

    const handleInvoiceSuccess = useCallback(() => {
        setInvoiceDialogState({ open: false, visit: null });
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
            <Tabs defaultValue="doctors">
                <TabsList className='translate-z-0'>
                    <TabsTrigger value="doctors">{t('doctors')}</TabsTrigger>
                    <TabsTrigger value="clinics">{t('clinics')}</TabsTrigger>
                </TabsList>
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
                loadingVisit={isLoadingVisit}
            />

            <CreateInvoiceDialog
                visit={invoiceDialogState.visit}
                open={invoiceDialogState.open}
                onClose={() => setInvoiceDialogState({ open: false, visit: null })}
                onSuccess={handleInvoiceSuccess}
            />
        </div>
    )
}

export default AppointmentSchedule;

export type { Appointment, AppointmentScheduleProps } from './types';

export { default as DaySelect } from './DaySelect';