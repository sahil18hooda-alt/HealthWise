'use server';

import { predictPatientRisk } from '@/ai/flows/predict-patient-risk';
import { z } from 'zod';

const riskPredictionSchema = z.object({
  age: z.coerce.number().min(0, 'Age must be a positive number.'),
  sex: z.enum(['Male', 'Female', 'Other']),
  preExistingConditions: z.string().min(1, 'Please list any pre-existing conditions, or enter "None".'),
  recentProcedure: z.string().min(1, 'Please enter the recent procedure, or enter "None".'),
  uploadedHealthData: z.string().min(10, 'Please provide a summary of health data (at least 10 characters).'),
  avgHeartRate: z.coerce.number().optional(),
  avgStepsPerDay: z.coerce.number().optional(),
});

export async function getPatientRiskPrediction(prevState: any, formData: FormData) {
  const validatedFields = riskPredictionSchema.safeParse({
    age: formData.get('age'),
    sex: formData.get('sex'),
    preExistingConditions: formData.get('preExistingConditions'),
    recentProcedure: formData.get('recentProcedure'),
    uploadedHealthData: formData.get('uploadedHealthData'),
    avgHeartRate: formData.get('avgHeartRate') || undefined,
    avgStepsPerDay: formData.get('avgStepsPerDay') || undefined,
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await predictPatientRisk(validatedFields.data);
    return { data: result };
  } catch (error) {
    console.error(error);
    return { message: 'An unexpected error occurred while calculating patient risk. Please try again.' };
  }
}
