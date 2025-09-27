'use client';

import { DaySelect } from '@/components/widgets/appointmentSchedule';
import DoctorAppointmentsList from '@/components/widgets/doctorAppointments';
import { usePageHeader } from '@/hooks/use-page-header';
import { Stethoscope } from 'lucide-react';
import React, { useCallback, useState } from 'react'

export default function DoctorDashboard() {
  // Set page header
  usePageHeader(Stethoscope, 'Doctor Dashboard');
  
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const handleDateChange = useCallback((date: Date | undefined) => {
    if (date) {
      setSelectedDate(date);
    }
  }, []);

  return (
    <div className='w-full hidden overflow-hidden md:block'>
      <div className='w-full flex gap-4'>
        <div className='w-2xs h-full sticky top-0 flex-shrink-0'>
          <DaySelect
            selected={selectedDate}
            onSelect={handleDateChange}
          />
        </div>
        <div className='flex-1 min-w-0'>
          <DoctorAppointmentsList selectedDate={selectedDate} />
        </div>
      </div>
    </div>
  );
}
