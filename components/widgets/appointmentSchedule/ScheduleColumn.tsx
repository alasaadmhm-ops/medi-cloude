import React, { useState, useRef, useMemo, useCallback, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Plus } from 'lucide-react';
import { Appointment } from './types';
import { timeSlots } from './constants';
import { useSelection } from './SelectionContext';
import { LoaderIcon } from 'lucide-react';
import { getAppointmentBlockColor } from '@/lib/utils/visit-utils';

const ScheduleCell = React.memo(function ScheduleCell({
    rowIndex,
    isSelected,
    onMouseDown,
    onMouseEnter,
    hasAppointment,
    isDisabled
}: {
    rowIndex: number;
    isSelected: boolean;
    onMouseDown: (rowIndex: number) => void;
    onMouseEnter: (rowIndex: number) => void;
    hasAppointment: boolean;
    isDisabled: boolean;
}) {
    const handleMouseDown = useCallback(() => {
        if (isDisabled) return;
        onMouseDown(rowIndex);
    }, [onMouseDown, rowIndex, isDisabled]);

    const handleMouseEnter = useCallback(() => {
        if (isDisabled) return;
        onMouseEnter(rowIndex);
    }, [onMouseEnter, rowIndex, isDisabled]);

    return (
        <div
            className={cn(
                'h-12 px-3 py-3 relative flex items-center justify-center transition-colors select-none',
                isDisabled 
                    ? 'cursor-not-allowed bg-muted/20 opacity-50' 
                    : 'cursor-pointer',
                !isDisabled && isSelected && 'bg-muted/80',
                !isDisabled && !hasAppointment && 'hover:bg-muted/50'
            )}
            onMouseDown={handleMouseDown}
            onMouseEnter={handleMouseEnter}
        >
            {!hasAppointment && !isDisabled && <Plus className='w-4 h-4 text-muted-foreground opacity-40' />}
        </div>
    );
});

const AppointmentBlock = React.memo(function AppointmentBlock({
    appointment,
    startRow,
    duration,
    isSelected,
    isLoading, // Existing prop
    disabled, // New prop
    onClick
}: {
    appointment: Appointment;
    startRow: number;
    duration: number;
    isSelected: boolean;
    isLoading: boolean; // Existing prop
    disabled: boolean; // New prop
    onClick?: (appointment: Appointment) => void;
}) {
    const height = duration * 48;
    const top = startRow * 48;

    const handleClick = useCallback((e: React.MouseEvent) => {
        if (disabled) return; // Disable interaction if disabled is true
        e.stopPropagation();
        console.log('AppointmentBlock clicked:', appointment);
        onClick?.(appointment);
    }, [onClick, appointment, disabled]);

    const statusColors = getAppointmentBlockColor(appointment.status);
    
    return (
        <div
            className={cn(
                'absolute z-10 left-1 right-1 rounded-lg px-3 py-2 flex flex-col justify-center transition-all duration-200 cursor-pointer',
                statusColors,
                isSelected && 'ring-2 ring-primary bg-primary/35',
                disabled && 'opacity-50 cursor-not-allowed' // Add visual indication
            )}
            style={{
                top: `${top + 2}px`,
                height: `${height - 4}px`
            }}
            onClick={handleClick}
        >
            {isLoading ? (
                <div className="flex justify-center items-center h-full">
                    <LoaderIcon className="animate-spin" />
                </div>
            ) : (
                <div className="text-xs text-left truncate">
                    <div className="font-medium text-foreground mb-0.5 leading-tight">
                        {appointment.title || 'Appointment'}
                    </div>
                    {appointment.patientName && (
                        <div className="text-muted-foreground leading-tight">
                            {appointment.patientName}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
});

const ScheduleColumn = React.memo(function ScheduleColumn({
    columnId,
    title,
    appointments,
    onAppointmentClick,
    loadingAppointments,
    isTimeSlotInPast
}: {
    columnId: number;
    title: string;
    appointments: Appointment[];
    onAppointmentClick?: (appointment: Appointment) => void;
    loadingAppointments: Set<string>;
    isTimeSlotInPast: (timeSlot: string) => boolean;
}) {
    const { selectionState, setSelectionState, onSelectionComplete } = useSelection();
    const [isDragging, setIsDragging] = useState(false);
    const dragStartRef = useRef<number>(-1);

    // Create appointment data for this column
    const appointmentData = useMemo(() => {
        const occupiedSlots = new Set<number>();
        const appointmentBlocks: Array<{
            appointment: Appointment;
            startRow: number;
            duration: number;
        }> = [];

        appointments.forEach(appointment => {
            const startIndex = timeSlots.findIndex(slot => slot === appointment.startTime);
            const endIndex = timeSlots.findIndex(slot => slot === appointment.endTime);
            
            if (startIndex !== -1 && endIndex !== -1) {
                const duration = endIndex - startIndex;
                appointmentBlocks.push({
                    appointment,
                    startRow: startIndex,
                    duration
                });

                // Mark all slots as occupied
                for (let i = startIndex; i < endIndex; i++) {
                    occupiedSlots.add(i);
                }
            }
        });

        return { occupiedSlots, appointmentBlocks };
    }, [appointments]);

    const isAppointmentSelected = useCallback((startRow: number, duration: number): boolean => {
        if (!selectionState || selectionState.columnId !== columnId) return false;
        
        const selectionStart = Math.min(selectionState.startRow, selectionState.endRow);
        const selectionEnd = Math.max(selectionState.startRow, selectionState.endRow);
        const appointmentEnd = startRow + duration - 1;

        return !(appointmentEnd < selectionStart || startRow > selectionEnd);
    }, [selectionState, columnId]);

    const handleMouseDown = useCallback((rowIndex: number) => {
        const timeSlot = timeSlots[rowIndex];
        if (isTimeSlotInPast(timeSlot)) return; // Don't allow selection of past slots
        
        setIsDragging(true);
        dragStartRef.current = rowIndex;
        setSelectionState({
            columnId,
            startRow: rowIndex,
            endRow: rowIndex,
            isSelecting: true
        });
    }, [columnId, setSelectionState, isTimeSlotInPast]);

    const handleMouseEnter = useCallback((rowIndex: number) => {
        if (isDragging && dragStartRef.current !== -1) {
            const timeSlot = timeSlots[rowIndex];
            if (isTimeSlotInPast(timeSlot)) return; // Don't allow selection of past slots
            
            setSelectionState({
                columnId,
                startRow: dragStartRef.current,
                endRow: rowIndex,
                isSelecting: true
            });
        }
    }, [isDragging, columnId, setSelectionState, isTimeSlotInPast]);

    const handleMouseUp = useCallback(() => {
        if (isDragging && selectionState && selectionState.columnId === columnId) {
            const startRow = Math.min(selectionState.startRow, selectionState.endRow);
            const endRow = Math.max(selectionState.startRow, selectionState.endRow);
            
            // Check if any of the selected slots are in the past
            let hasPastSlots = false;
            for (let i = startRow; i <= endRow; i++) {
                if (isTimeSlotInPast(timeSlots[i])) {
                    hasPastSlots = true;
                    break;
                }
            }
            
            if (hasPastSlots) {
                // Don't create appointment if any slot is in the past
                setIsDragging(false);
                dragStartRef.current = -1;
                setSelectionState(null);
                return;
            }
            
            let hasAppointments = false;
            for (let i = startRow; i <= endRow; i++) {
                if (appointmentData.occupiedSlots.has(i)) {
                    hasAppointments = true;
                    break;
                }
            }
            
            if (!hasAppointments) {
                const startTime = timeSlots[startRow];
                const endTime = timeSlots[endRow + 1] || timeSlots[timeSlots.length - 1];
                onSelectionComplete(columnId, startTime, endTime);
            }
        }
        
        setIsDragging(false);
        dragStartRef.current = -1;
        setSelectionState(null);
    }, [isDragging, selectionState, columnId, onSelectionComplete, setSelectionState, appointmentData.occupiedSlots, isTimeSlotInPast]);

    useEffect(() => {
        if (isDragging) {
            document.addEventListener('mouseup', handleMouseUp);
            return () => document.removeEventListener('mouseup', handleMouseUp);
        }
    }, [isDragging, handleMouseUp]);

    const isCellSelected = useCallback((rowIndex: number): boolean => {
        if (!selectionState || selectionState.columnId !== columnId) return false;
        
        const minRow = Math.min(selectionState.startRow, selectionState.endRow);
        const maxRow = Math.max(selectionState.startRow, selectionState.endRow);
        
        return rowIndex >= minRow && rowIndex <= maxRow;
    }, [selectionState, columnId]);

    return (
        <div className="min-w-32 grow shrink-0 border-e last:border-e-0">
            <div className="h-10 px-2 font-medium text-start text-foreground border-b flex items-center whitespace-nowrap">
                {title}
            </div>
            <div className="relative">
                {/* Render time slot cells */}
                {timeSlots.map((timeSlot, rowIndex) => (
                    <ScheduleCell
                        key={rowIndex}
                        rowIndex={rowIndex}
                        hasAppointment={appointmentData.occupiedSlots.has(rowIndex)}
                        isSelected={isCellSelected(rowIndex)}
                        isDisabled={isTimeSlotInPast(timeSlot)}
                        onMouseDown={handleMouseDown}
                        onMouseEnter={handleMouseEnter}
                    />
                ))}
                
                {/* Render appointment blocks */}
                {appointmentData.appointmentBlocks.map((block, index) => (
                    <AppointmentBlock
                        key={`${block.appointment.id}-${block.startRow}`}
                        appointment={block.appointment}
                        startRow={block.startRow}
                        duration={block.duration}
                        isSelected={isAppointmentSelected(block.startRow, block.duration)}
                        isLoading={loadingAppointments.has(block.appointment.id)} // Existing prop
                        disabled={loadingAppointments.size > 0} // New prop
                        onClick={onAppointmentClick}
                    />
                ))}
            </div>
        </div>
    );
});

export default ScheduleColumn;
