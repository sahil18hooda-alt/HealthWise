'use server';

import { getAITherapistResponse } from '@/ai/flows/ai-therapist';
import { AITherapistInputSchema, type AITherapistInput } from '@/ai/flows/ai-therapist.dtos';

export async function getResponse(input: AITherapistInput): Promise<{ response: string } | { error: string }> {
  const validatedFields = AITherapistInputSchema.safeParse(input);

  if (!validatedFields.success) {
    return {
      error: 'Invalid input. ' + validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await getAITherapistResponse(validatedFields.data);
    return { response: result.response };
  } catch (error) {
    console.error('Error getting AI response:', error);
    return { error: 'Failed to get a response from the AI. Please try again.' };
  }
}
