import React from 'react'
import HRNav from '@/components/navigation/HRNav'
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: "MediCloud Dashboard",
    description: "Clinic Management Platform",
  };

export default function HRLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className='w-full'>
            <div className='w-full flex gap-4 items-start'>
                <div className='w-2xs h-full sticky top-0'>
                    <div className='bg-sidebar border-sidebar-border border rounded-lg'>
                        <HRNav />
                    </div>
                </div>
                <div className='flex-1'>
                    {children}
                </div>
            </div>
        </div>
    )
}
