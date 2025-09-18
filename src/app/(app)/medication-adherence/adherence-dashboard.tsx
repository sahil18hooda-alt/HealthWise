'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, XCircle, AlertCircle, Calendar } from 'lucide-react';
import type { Medication, AdherenceLog } from './types';

interface AdherenceDashboardProps {
  medications: Medication[];
  adherence: AdherenceLog;
}

export function AdherenceDashboard({ medications, adherence }: AdherenceDashboardProps) {
  const totalDoses = medications.length * 30 * 3; // Assuming 30 days, 3 times a day max for this example
  const takenDoses = Object.values(adherence).flat().filter(log => log.status === 'Taken').length;
  const missedDoses = Object.values(adherence).flat().filter(log => log.status === 'Missed').length;
  const adherenceRate = totalDoses > 0 ? Math.round((takenDoses / (takenDoses + missedDoses)) * 100) : 100;
  
  const getRateColor = (rate: number) => {
    if (rate >= 90) return 'text-green-500';
    if (rate >= 70) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Adherence Dashboard
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="flex flex-col items-center justify-center p-4 bg-muted/50 rounded-lg">
          <span className="text-sm text-muted-foreground">Overall Adherence</span>
          <span className={`text-3xl font-bold ${getRateColor(adherenceRate)}`}>{adherenceRate}%</span>
        </div>
        <div className="flex flex-col items-center justify-center p-4 bg-muted/50 rounded-lg">
           <span className="text-sm text-muted-foreground">Doses Taken</span>
           <div className="flex items-center gap-2">
            <CheckCircle2 className="h-6 w-6 text-green-500" />
            <span className="text-3xl font-bold">{takenDoses}</span>
           </div>
        </div>
        <div className="flex flex-col items-center justify-center p-4 bg-muted/50 rounded-lg">
           <span className="text-sm text-muted-foreground">Doses Missed</span>
           <div className="flex items-center gap-2">
            <XCircle className="h-6 w-6 text-red-500" />
            <span className="text-3xl font-bold">{missedDoses}</span>
           </div>
        </div>
        <div className="flex flex-col items-center justify-center p-4 bg-muted/50 rounded-lg">
           <span className="text-sm text-muted-foreground">Pending Doses</span>
           <div className="flex items-center gap-2">
            <AlertCircle className="h-6 w-6 text-yellow-500" />
            <span className="text-3xl font-bold">
              {medications.flatMap(m => m.timing).length * 30 - (takenDoses + missedDoses)}
            </span>
           </div>
        </div>
      </CardContent>
    </Card>
  );
}
