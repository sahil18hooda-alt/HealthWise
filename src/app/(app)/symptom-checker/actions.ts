'use server';

import { analyzeSymptomsAndSuggestConditions } from '@/ai/flows/analyze-symptoms-and-suggest-conditions';
import { z } from 'zod';

const symptomSchema = z.object({
  symptoms: z.string().min(10, { message: 'Please describe your symptoms in at least 10 characters.' }),
});

export async function getSymptomAnalysis(prevState: any, formData: FormData) {
  const validatedFields = symptomSchema.safeParse({
    symptoms: formData.get('symptoms'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await analyzeSymptomsAndSuggestConditions({
      symptoms: validatedFields.data.symptoms,
    });
    return { data: result };
  } catch (error) {
    console.error(error);
    return { message: 'An unexpected error occurred while analyzing symptoms. Please try again.' };
  }
}
