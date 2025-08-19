import React from 'react'
import DataNav from '@/components/navigation/DataNav'

export default function DataLayout({ children }: { children: React.ReactNode }) {
    console.log("---- data page")
    return (
        <div className='w-full'>
            <div className='w-full flex gap-4'>
                <div className='w-2xs h-full sticky top-6'>
                    <div className='bg-sidebar border-sidebar-border border rounded-lg'>
                        <DataNav />
                    </div>
                </div>
                <div className='flex-1'>
                    {children}
                </div>
            </div>
        </div>
    )
}
