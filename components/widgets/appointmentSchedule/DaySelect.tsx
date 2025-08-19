import { Calendar } from '@/components/ui/calendar'
import React from 'react'

interface DaySelectProps {
    selected?: Date;
    onSelect?: (date: Date | undefined) => void;
}

export default function DaySelect({ selected, onSelect }: DaySelectProps) {
    return (
        <Calendar 
            mode='single' 
            selected={selected} 
            onSelect={onSelect} 
            className='rounded-lg w-full border' 
        />
    )
}
