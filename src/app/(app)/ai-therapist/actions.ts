'use server';

import { getAITherapistResponse } from '@/ai/flows/ai-therapist';
import { z } from 'zod';
import { AITherapistInputSchema } from '@/ai/flows/ai-therapist.dtos';

export async function getResponse(input: z.infer<typeof AITherapistInputSchema>) {
  const validatedFields = AITherapistInputSchema.safeParse(input);

  if (!validatedFields.success) {
    throw new Error('Invalid input for AI Therapist');
  }

  try {
    const result = await getAITherapistResponse(validatedFields.data);
    return result;
  } catch (error) {
    console.error(error);
    throw new Error('An unexpected error occurred. Please try again.');
  }
}
