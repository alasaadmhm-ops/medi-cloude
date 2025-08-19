'use client';

import AppointmentSchedule, { DaySelect } from '@/components/widgets/appointmentSchedule';
import React, { useCallback, useState } from 'react'

export default function Dashboard() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const handleCreateAppointment = useCallback((day: number, monthIdx: number) => {
    console.log("Create appointment for day:", day, "month:", monthIdx);
  }, []);

  const handleDateChange = useCallback((date: Date | undefined) => {
    if (date) {
      setSelectedDate(date);
    }
  }, []);

  console.log("-- page")

  return (
    <div>
      <div className='w-full hidden md:block'>
        <div className='w-full flex gap-2'>
          <div className='w-2xs h-full sticky top-0'>
            <DaySelect 
              selected={selectedDate} 
              onSelect={handleDateChange} 
            />
          </div>
          <div className='flex-1'>
            <AppointmentSchedule 
              selectedDate={selectedDate}
              onDateChange={handleDateChange}
              onCreateAppointment={handleCreateAppointment} 
            />
          </div>
        </div>
      </div>
    </div>
  )
}
