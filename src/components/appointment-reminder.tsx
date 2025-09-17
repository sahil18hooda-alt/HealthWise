
'use client';

import React from 'react';
import { useAppointment } from '@/context/AppointmentContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Clock, X } from 'lucide-react';
import { Button } from './ui/button';
import { format } from 'date-fns';

export function AppointmentReminder() {
  const { appointment, clearAppointment } = useAppointment();

  if (!appointment) {
    return null;
  }

  return (
    <div className="p-2">
      <Card className="bg-accent/50 border-accent relative group-data-[collapsible=icon]:hidden">
        <CardHeader className="p-3">
          <CardTitle className="text-sm text-accent-foreground">
            Upcoming Appointment
          </CardTitle>
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-1 right-1 h-6 w-6 text-accent-foreground/70 hover:text-accent-foreground"
            onClick={clearAppointment}
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Clear appointment</span>
          </Button>
        </CardHeader>
        <CardContent className="p-3 pt-0 text-xs text-accent-foreground/90 space-y-2">
          <p className="font-semibold">{appointment.provider.name}</p>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span>{format(appointment.date, 'PPP')}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            <span>{appointment.time}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
