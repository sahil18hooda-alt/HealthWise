'use server';

import { getAITherapistResponse, AITherapistInputSchema } from '@/ai/flows/ai-therapist';
import { z } from 'zod';

const therapistActionSchema = z.object({
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string(),
  })),
  newMessage: z.string().min(1, 'Message cannot be empty.'),
});

export async function getResponse(prevState: any, formData: FormData) {
  const historyRaw = formData.get('history');
  const history = historyRaw ? JSON.parse(historyRaw as string) : [];
  
  const validatedFields = therapistActionSchema.safeParse({
    history: history,
    newMessage: formData.get('newMessage'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await getAITherapistResponse({
      history: validatedFields.data.history,
      newMessage: validatedFields.data.newMessage,
    });
    return { data: result };
  } catch (error) {
    console.error(error);
    return { message: 'An unexpected error occurred. Please try again.' };
  }
}
