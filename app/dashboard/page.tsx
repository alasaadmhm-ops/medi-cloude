'use client';

import DoctorDashboard from '@/components/homepage/doctor';
import ReceptionistDashboard from '@/components/homepage/receptionist';
import AppointmentSchedule, { DaySelect } from '@/components/widgets/appointmentSchedule';
import DoctorAppointmentsList from '@/components/widgets/doctorAppointments';
import { useAuthStore } from '@/providers/AuthProvider';
import { UserRole } from '@/types';
import React from 'react'

export default function Dashboard() {
  const hasRole = useAuthStore(state => state.hasRole);

  if (hasRole(UserRole.DOCTOR)) {
    return <DoctorDashboard />;
  }

  return (
    <ReceptionistDashboard />
  )
}
