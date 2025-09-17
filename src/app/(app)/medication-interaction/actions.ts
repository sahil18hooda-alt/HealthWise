'use server';

import { checkForMedicationInteractions } from '@/ai/flows/check-for-medication-interactions';
import { z } from 'zod';

const medicationSchema = z.object({
  medications: z.array(z.string().min(1, { message: 'Medication name cannot be empty.' })).min(2, { message: 'Please enter at least two medications to check.' }),
});

export async function getMedicationInteractions(prevState: any, formData: FormData) {
  const medications = formData.getAll('medications').filter(m => String(m).trim() !== '') as string[];
  
  const validatedFields = medicationSchema.safeParse({ medications });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await checkForMedicationInteractions({
      medications: validatedFields.data.medications,
    });
    return { data: result };
  } catch (error) {
    console.error(error);
    return { message: 'An unexpected error occurred while checking for interactions. Please try again.' };
  }
}
