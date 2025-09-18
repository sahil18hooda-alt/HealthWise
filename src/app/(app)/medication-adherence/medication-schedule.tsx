'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, SkipForward, Clock, Camera } from 'lucide-react';
import type { Medication, AdherenceLog, DoseTime } from './types';
import { PillVerifier } from './pill-verifier';

interface MedicationScheduleProps {
  schedule: {
    Morning: Medication[];
    Afternoon: Medication[];
    Evening: Medication[];
    Bedtime: Medication[];
  };
  adherence: AdherenceLog;
  onUpdateAdherence: (medicationId: string, time: DoseTime, status: 'Taken' | 'Missed') => void;
}

const timeSlots: DoseTime[] = ['Morning', 'Afternoon', 'Evening', 'Bedtime'];

export function MedicationSchedule({ schedule, adherence, onUpdateAdherence }: MedicationScheduleProps) {
  
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

  const isActionTaken = (medId: string, time: DoseTime) => {
    const log = adherence[today] || [];
    return log.some(entry => entry.medicationId === medId && entry.time === time);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Today's Medication Schedule</CardTitle>
        <CardDescription>
          Here is your personalized medication plan for today. Mark each dose as you take it.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {timeSlots.map((time) => {
          const medsForTime = schedule[time];
          if (medsForTime.length === 0) return null;

          return (
            <div key={time}>
              <h3 className="flex items-center gap-2 text-lg font-semibold mb-2">
                <Clock className="h-5 w-5 text-primary" />
                {time}
              </h3>
              <div className="space-y-3 pl-4 border-l-2 border-primary/20">
                {medsForTime.map((med) => (
                  <div key={med.id} className="p-3 bg-muted/50 rounded-lg flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                    <div>
                      <p className="font-semibold">{med.name}</p>
                      <p className="text-sm text-muted-foreground">{med.dosage} - {med.frequency}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {isActionTaken(med.id, time) ? (
                        <div className="flex items-center gap-2 text-green-600 font-medium text-sm p-2 rounded-md bg-green-100">
                          <Check className="h-4 w-4" />
                          <span>Completed</span>
                        </div>
                      ) : (
                        <>
                          <PillVerifier medication={med} />
                          <Button size="sm" onClick={() => onUpdateAdherence(med.id, time, 'Taken')}>
                            <Check className="h-4 w-4 mr-1" /> Take
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => onUpdateAdherence(med.id, time, 'Missed')}>
                            <SkipForward className="h-4 w-4 mr-1" /> Skip
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
