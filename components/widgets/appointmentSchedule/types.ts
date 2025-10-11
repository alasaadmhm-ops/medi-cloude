import { Visit } from "@/types";

export interface Appointment {
    id: string;
    clinicId: number;
    doctorId: number;
    startTime: string;
    endTime: string;
    title?: string;
    patientName?: string;
    status: string;
    visit?: Visit;
}

export interface SelectionState {
    columnId: number;
    startRow: number;
    endRow: number;
    isSelecting: boolean;
}

export interface SelectionContextType {
    selectionState: SelectionState | null;
    setSelectionState: (state: SelectionState | null) => void;
    onSelectionComplete: (columnId: number, startTime: string, endTime: string) => void;
}

export interface CreateAppointmentDialogState {
    open: boolean;
    columnId?: number;
    columnType?: 'clinics' | 'doctors';
    startTime?: string;
    endTime?: string;
    date?: Date;
    availableClinics?: Array<{ id: number; title: string }>;
    availableDoctors?: Array<{ id: number; title: string }>;
}

export interface AppointmentScheduleProps {
    doctors?: string[];
    clinics?: string[];
    appointments?: Appointment[];
    onCreateAppointment?: (day: number, month: number) => void;
}
