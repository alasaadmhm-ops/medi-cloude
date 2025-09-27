'use client';

import DoctorDashboard from '@/components/homepage/doctor';
import ReceptionistDashboard from '@/components/homepage/receptionist';
import AppointmentSchedule, { DaySelect } from '@/components/widgets/appointmentSchedule';
import DoctorAppointmentsList from '@/components/widgets/doctorAppointments';
import { useAuthStore } from '@/providers/AuthProvider';
import { usePageHeader } from '@/hooks/use-page-header';
import { Home } from 'lucide-react';
import { UserRole } from '@/types';
import { useTranslations } from 'next-intl';
import React from 'react'

export default function Dashboard() {
  const hasRole = useAuthStore(state => state.hasRole);
  const t = useTranslations('pages');
  
  // Set page header
  usePageHeader(Home, t('dashboard'));

  if (hasRole(UserRole.DOCTOR)) {
    return <DoctorDashboard />;
  }

  return (
    <ReceptionistDashboard />
  )
}
