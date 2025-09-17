'use server';

import { generateClinicalNote } from '@/ai/flows/generate-clinical-note';
import { z } from 'zod';

const noteSchema = z.object({
  conversation: z.string().min(20, { message: 'Please provide a conversation with at least 20 characters.' }),
});

export async function getClinicalNote(prevState: any, formData: FormData) {
  const validatedFields = noteSchema.safeParse({
    conversation: formData.get('conversation'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await generateClinicalNote({
      conversation: validatedFields.data.conversation,
    });
    return { data: result };
  } catch (error) {
    console.error(error);
    return { message: 'An unexpected error occurred while generating the clinical note. Please try again.' };
  }
}
