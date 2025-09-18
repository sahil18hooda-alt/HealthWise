export type Medication = {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  timing: string[];
};

export type DoseTime = 'Morning' | 'Afternoon' | 'Evening' | 'Bedtime';

export type AdherenceStatus = 'Taken' | 'Missed';

export type AdherenceEntry = {
  medicationId: string;
  time: DoseTime;
  status: AdherenceStatus;
  timestamp: string;
};

export type AdherenceLog = {
  [date: string]: AdherenceEntry[]; // Date as YYYY-MM-DD
};
