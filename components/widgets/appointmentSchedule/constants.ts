import { Appointment } from './types';

const generateTimeSlots = (start: string, end: string, interval: number) => {
    const slots = [];
    let [hour, minute] = start.split(":").map(Number);
    const [endHour, endMinute] = end.split(":").map(Number);
    while (hour < endHour || (hour === endHour && minute <= endMinute)) {
        const formatted = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push(formatted);
        minute += interval;
        if (minute >= 60) {
            hour += 1;
            minute -= 60;
        }
    }
    return slots;
};

export const timeSlots = generateTimeSlots("09:00", "17:30", 15);

// Dummy data for clinics and doctors
export const dummyClinics = ["Main Clinic", "Emergency Clinic", "Pediatric Clinic", "Orthopedic Clinic"];
export const dummyDoctors = ["Dr. Smith", "Dr. Johnson", "Dr. Williams", "Dr. Brown"];
