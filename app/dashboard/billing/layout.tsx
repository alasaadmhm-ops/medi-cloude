import React from 'react'
import BillingNav from '@/components/navigation/BillingNav'
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: "MediCloud Dashboard - Billing",
    description: "Billing and Invoicing Management Platform",
  };

export default function BillingLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className='w-full'>
            <div className='w-full flex gap-4 items-start'>
                <div className='w-2xs h-full sticky top-0'>
                    <div className='bg-sidebar border-sidebar-border border rounded-lg'>
                        <BillingNav />
                    </div>
                </div>
                <div className='flex-1 min-w-0'>
                    {children}
                </div>
            </div>
        </div>
    )
}
