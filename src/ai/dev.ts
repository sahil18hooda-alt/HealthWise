import { config } from 'dotenv';
config();

import '@/ai/flows/check-for-medication-interactions.ts';
import '@/ai/flows/analyze-symptoms-and-suggest-conditions.ts';
import '@/ai/flows/predict-patient-risk.ts';
import '@/ai/flows/generate-clinical-note.ts';
import '@/ai/flows/analyze-lab-report.ts';
import '@/ai/flows/ai-therapist.ts';
import '@/ai/flows/ai-therapist.dtos.ts';
