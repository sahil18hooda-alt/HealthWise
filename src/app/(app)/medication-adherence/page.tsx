'use client';

import { useState, useMemo, useEffect } from 'react';
import { PrescriptionUploader } from './prescription-uploader';
import { MedicationSchedule } from './medication-schedule';
import type { Medication, AdherenceLog, DoseTime } from './types';
import { ShieldPlus } from 'lucide-react';
import { AdherenceDashboard } from './adherence-dashboard';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

export default function MedicationAdherencePage() {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [adherence, setAdherence] = useState<AdherenceLog>({});

  useEffect(() => {
    try {
      const storedMeds = localStorage.getItem('medicationSchedule');
      const storedAdherence = localStorage.getItem('medicationAdherence');
      if (storedMeds) {
        setMedications(JSON.parse(storedMeds));
      }
      if (storedAdherence) {
        setAdherence(JSON.parse(storedAdherence));
      }
    } catch (error) {
      console.error("Failed to load data from localStorage", error);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('medicationSchedule', JSON.stringify(medications));
    } catch (error) {
       console.error("Failed to save medications to localStorage", error);
    }
  }, [medications]);

  useEffect(() => {
    try {
      localStorage.setItem('medicationAdherence', JSON.stringify(adherence));
    } catch (error) {
        console.error("Failed to save adherence to localStorage", error);
    }
  }, [adherence]);

  const handlePrescriptionAnalyzed = (newMedications: Medication[]) => {
    setMedications(newMedications);
    setAdherence({}); // Reset adherence when a new prescription is uploaded
  };

  const handleUpdateAdherence = (medicationId: string, time: DoseTime, status: 'Taken' | 'Missed') => {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    
    setAdherence(prev => {
      const todayLog = prev[today] || [];
      const updatedLog = [...todayLog, { medicationId, time, status, timestamp: new Date().toISOString() }];
      return { ...prev, [today]: updatedLog };
    });
  };

  const schedule = useMemo(() => {
    const initialSchedule: { [key in DoseTime]: Medication[] } = {
      Morning: [],
      Afternoon: [],
      Evening: [],
      Bedtime: [],
    };
    return medications.reduce((acc, med) => {
      med.timing.forEach(time => {
        if (time in acc) {
          acc[time as DoseTime].push(med);
        }
      });
      return acc;
    }, initialSchedule);
  }, [medications]);

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <ShieldPlus className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Medication Adherence AI</h1>
          <p className="text-muted-foreground">
            Upload your prescription to automatically generate a schedule and track your adherence.
          </p>
        </div>
      </div>

      <PrescriptionUploader onAnalysisComplete={handlePrescriptionAnalyzed} />

      {medications.length > 0 ? (
        <>
            <AdherenceDashboard medications={medications} adherence={adherence} />
            <MedicationSchedule 
                schedule={schedule}
                adherence={adherence}
                onUpdateAdherence={handleUpdateAdherence} 
            />
        </>
      ) : (
        <Alert>
            <ShieldPlus className="h-4 w-4" />
            <AlertTitle>No Schedule Found</AlertTitle>
            <AlertDescription>
                Upload a photo of your prescription to get started. Your AI-powered medication schedule will appear here.
            </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
