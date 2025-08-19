import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { SelectionContextType, SelectionState } from './types';

const SelectionContext = createContext<SelectionContextType | null>(null);

export const useSelection = () => {
    const context = useContext(SelectionContext);
    if (!context) {
        throw new Error('useSelection must be used within SelectionProvider');
    }
    return context;
};

export const SelectionProvider = React.memo(function SelectionProvider({ 
    children, 
    groupBy,
    onCreateAppointment 
}: { 
    children: React.ReactNode;
    groupBy: 'clinics' | 'doctors';
    onCreateAppointment: (columnId: number, columnType: 'clinics' | 'doctors', startTime: string, endTime: string) => void;
}) {
    const [selectionState, setSelectionState] = useState<SelectionState | null>(null);

    const onSelectionComplete = useCallback((columnId: number, startTime: string, endTime: string) => {
        console.log(`Selected ${groupBy.slice(0, -1)}: ${columnId}, Time: ${startTime} - ${endTime}`);
        console.log('Calling onCreateAppointment with:', { columnId, groupBy, startTime, endTime });
        
        // Trigger appointment creation dialog
        onCreateAppointment(columnId, groupBy, startTime, endTime);
    }, [groupBy, onCreateAppointment]);

    const contextValue = useMemo(() => ({
        selectionState,
        setSelectionState,
        onSelectionComplete
    }), [selectionState, onSelectionComplete]);

    return (
        <SelectionContext.Provider value={contextValue}>
            {children}
        </SelectionContext.Provider>
    );
});
