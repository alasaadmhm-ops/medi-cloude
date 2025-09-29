import React, { useMemo, useState, useEffect } from 'react';
import { Appointment } from './types';
import { SelectionProvider } from './SelectionContext';
import TimeColumn from './TimeColumn';
import ScheduleColumn from './ScheduleColumn';
import { timeSlots } from './constants';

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
    loadingAppointments,
    selectedDate
}: {
    groupList: AppointmentItem[];
    appointments: Appointment[];
    groupBy: 'clinics' | 'doctors';
    onCreateAppointment: (columnId: number, columnType: 'clinics' | 'doctors', startTime: string, endTime: string) => void;
    onAppointmentClick?: (appointment: Appointment) => void;
    loadingAppointments: Set<string>;
    selectedDate: Date;
}) {
    const isToday = useMemo(() => {
        const today = new Date();
        return selectedDate.toDateString() === today.toDateString();
    }, [selectedDate]);

    const [currentTime, setCurrentTime] = useState(new Date());

    // Update current time every minute
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTime(new Date());
        }, 60000); // Update every minute

        return () => clearInterval(interval);
    }, []);

    // Calculate current time position
    const getCurrentTimePosition = useMemo(() => {
        const now = currentTime;
        const currentHour = now.getHours();
        const currentMinute = now.getMinutes();
        const currentTimeString = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;
        
        // Find the closest time slot
        const timeSlotIndex = timeSlots.findIndex(slot => slot >= currentTimeString) - 1;
        
        if (timeSlotIndex === -1) {
            // If current time is after all slots, return the last slot
            return timeSlots.length - 1;
        }
        
        // Calculate exact position withins the slot
        const slotStartTime = timeSlots[timeSlotIndex];
        if (!slotStartTime) {
            return timeSlots.length - 1;
        }
        const [slotHour, slotMinute] = slotStartTime.split(':').map(Number);
        const slotStartMinutes = slotHour * 60 + slotMinute;
        const currentMinutes = currentHour * 60 + currentMinute;

        console.log(timeSlotIndex, slotStartTime, slotStartMinutes, currentMinutes);
        
        const positionInSlot =  (currentMinutes - slotStartMinutes) / 15; // 15-minute slots
        console.log(positionInSlot);
        return timeSlotIndex + positionInSlot;
    }, [currentTime]);

    // Check if a time slot is in the past
    const isTimeSlotInPast = useMemo(() => {
        const now = currentTime;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const selectedDateOnly = new Date(selectedDate);
        selectedDateOnly.setHours(0, 0, 0, 0);
        
        // If the selected date is in the past, all time slots are disabled
        if (selectedDateOnly < today) {
            return () => true;
        }
        
        // If the selected date is in the future, no time slots are disabled
        if (selectedDateOnly > today) {
            return () => false;
        }
        
        // If it's today, check the time
        const currentHour = now.getHours();
        const currentMinute = now.getMinutes();
        const currentTimeString = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;
        
        return (timeSlot: string) => timeSlot < currentTimeString;
    }, [currentTime, selectedDate]);

    const appointmentsByColumn = useMemo(() => {
        const grouped: { [key: string]: Appointment[] } = {};
        
        groupList.forEach(item => {
            grouped[item.id] = appointments.filter(appointment => groupBy === 'clinics' ? appointment.clinicId === item.id : appointment.doctorId === item.id);
        });

        return grouped;
    }, [appointments, groupList]);

    return (
        <SelectionProvider groupBy={groupBy} onCreateAppointment={onCreateAppointment}>
            <div className='relative w-full min-w-0'>
                <div className="flex text-sm border border-border rounded-md bg-white overflow-x-auto">
                    <TimeColumn isTimeSlotInPast={isTimeSlotInPast} />
                    {groupList.map((item: AppointmentItem) => (
                        <ScheduleColumn
                            key={item.id}
                            columnId={item.id}
                            title={item.title}
                            appointments={appointmentsByColumn[item.id] || []}
                            onAppointmentClick={onAppointmentClick}
                            loadingAppointments={loadingAppointments}
                            isTimeSlotInPast={isTimeSlotInPast}
                        />
                    ))}
                </div>
                
                {/* Current time indicator line */}
                {isToday && <div 
                    className="absolute left-0 right-0 h-0.5 bg-red-500 z-20 pointer-events-none"
                    style={{
                        top: `${40 + (getCurrentTimePosition * 48)}px` // 40px for header + position * 48px per slot
                    }}
                />}
            </div>
        </SelectionProvider>
    );
});

export default FlexScheduleGrid;
