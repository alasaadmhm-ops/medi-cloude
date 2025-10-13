import React from 'react';
import { timeSlots } from './constants';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';

const TimeColumn = React.memo(function TimeColumn({ 
    isTimeSlotInPast 
}: { 
    isTimeSlotInPast: (timeSlot: string) => boolean 
}) {
    const t = useTranslations('appointmentSchedule');
    return (
        <div className="flex flex-col border-e border-border w-20 flex-shrink-0">
            <div className="h-10 px-2 text-left flex items-center font-medium text-foreground border-b whitespace-nowrap">
                {t('time')}
            </div>
            {timeSlots.map((slot) => (
                <div 
                    key={slot} 
                    className={cn(
                        "h-12 p-2 border-b flex items-center whitespace-nowrap",
                        isTimeSlotInPast(slot) 
                            ? "text-muted-foreground/50 bg-muted/30" 
                            : "text-foreground"
                    )}
                >
                    {slot}
                </div>
            ))}
        </div>
    );
});

export default TimeColumn;
