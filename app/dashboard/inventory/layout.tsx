import React from 'react'
import InventoryNav from '@/components/navigation/InventoryNav'

export default function InventoryLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className='w-full'>
            <div className='w-full flex gap-4 items-start'>
                <div className='w-2xs h-full sticky top-0'>
                    <div className='bg-sidebar border-sidebar-border border rounded-lg'>
                        <InventoryNav />
                    </div>
                </div>
                <div className='flex-1'>
                    {children}
                </div>
            </div>
        </div>
    )
}
