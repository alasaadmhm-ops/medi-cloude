'use client';

import AppointmentSchedule, { DaySelect } from '@/components/widgets/appointmentSchedule';
import { usePageHeader } from '@/hooks/use-page-header';
import { UserCheck } from 'lucide-react';
import React, { useCallback, useState } from 'react'

export default function ReceptionistDashboard() {
  // Set page header
  usePageHeader(UserCheck, 'Receptionist Dashboard');
  
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const handleDateChange = useCallback((date: Date | undefined) => {
    if (date) {
      setSelectedDate(date);
    }
  }, [])

  return (
    <div className='w-full hidden overflow-hidden md:block'>
      <div className='w-full flex gap-2'>
        <div className='w-2xs h-full sticky top-0 flex-shrink-0'>
          <DaySelect
            selected={selectedDate}
            onSelect={handleDateChange}
          />
        </div>
        <div className='flex-1 min-w-0'>
            <AppointmentSchedule
              selectedDate={selectedDate}
              onDateChange={handleDateChange}
            />
        </div>
      </div>
    </div>
  )
}
