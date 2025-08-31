import React, { useMemo } from 'react';
import { Appointment } from './types';
import { SelectionProvider } from './SelectionContext';
import TimeColumn from './TimeColumn';
import ScheduleColumn from './ScheduleColumn';

type AppointmentItem = {
    id: number;
    title: string;
}

const FlexScheduleGrid = React.memo(function FlexScheduleGrid({
    groupList,
    appointments,
    groupBy,
    onCreateAppointment,
    onAppointmentClick,
    loadingAppointments
}: {
    groupList: AppointmentItem[];
    appointments: Appointment[];
    groupBy: 'clinics' | 'doctors';
    onCreateAppointment: (columnId: number, columnType: 'clinics' | 'doctors', startTime: string, endTime: string) => void;
    onAppointmentClick?: (appointment: Appointment) => void;
    loadingAppointments: Set<string>;
}) {
    const appointmentsByColumn = useMemo(() => {
        const grouped: { [key: string]: Appointment[] } = {};
        
        groupList.forEach(item => {
            grouped[item.id] = appointments.filter(appointment => groupBy === 'clinics' ? appointment.clinicId === item.id : appointment.doctorId === item.id);
        });

        return grouped;
    }, [appointments, groupList]);

    return (
        <SelectionProvider groupBy={groupBy} onCreateAppointment={onCreateAppointment}>
            <div className="relative w-full overflow-x-auto">
                <div className="flex w-full text-sm border border-border rounded-md overflow-hidden bg-white">
                    <TimeColumn />
                    {groupList.map((item: AppointmentItem) => (
                        <ScheduleColumn
                            key={item.id}
                            columnId={item.id}
                            title={item.title}
                            appointments={appointmentsByColumn[item.id] || []}
                            onAppointmentClick={onAppointmentClick}
                            loadingAppointments={loadingAppointments}
                        />
                    ))}
                </div>
            </div>
        </SelectionProvider>
    );
});

export default FlexScheduleGrid;
