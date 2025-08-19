import React from 'react';
import { timeSlots } from './constants';

const TimeColumn = React.memo(function TimeColumn() {
    return (
        <div className="flex flex-col border-e border-border w-20">
            <div className="h-10 px-2 text-left flex items-center font-medium text-foreground border-b whitespace-nowrap">
                Time
            </div>
            {timeSlots.map((slot) => (
                <div 
                    key={slot} 
                    className="h-12 p-2 border-b text-foreground flex items-center whitespace-nowrap"
                >
                    {slot}
                </div>
            ))}
        </div>
    );
});

export default TimeColumn;
