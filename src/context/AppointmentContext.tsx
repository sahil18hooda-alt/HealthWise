
'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

type Provider = {
    name: string;
    specialty: string;
    address: string;
    phone: string;
};

type Appointment = {
    provider: Provider;
    date: Date;
    time: string;
};

type AppointmentContextType = {
    appointment: Appointment | null;
    setAppointment: (appointment: Appointment) => void;
    clearAppointment: () => void;
};

const AppointmentContext = createContext<AppointmentContextType | undefined>(undefined);

export const AppointmentProvider = ({ children }: { children: ReactNode }) => {
    const [appointment, setAppointmentState] = useState<Appointment | null>(null);

    const setAppointment = (appointment: Appointment) => {
        setAppointmentState(appointment);
    };

    const clearAppointment = () => {
        setAppointmentState(null);
    };

    return (
        <AppointmentContext.Provider value={{ appointment, setAppointment, clearAppointment }}>
            {children}
        </AppointmentContext.Provider>
    );
};

export const useAppointment = () => {
    const context = useContext(AppointmentContext);
    if (context === undefined) {
        throw new Error('useAppointment must be used within an AppointmentProvider');
    }
    return context;
};
