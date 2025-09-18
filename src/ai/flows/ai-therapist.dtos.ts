import {z} from 'genkit/zod';

export const MessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});

export const AITherapistInputSchema = z.object({
  message: z.string().describe('The new message from the user.'),
  history: z
    .array(MessageSchema)
    .describe('The previous conversation history.'),
});

export type AITherapistInput = z.infer<typeof AITherapistInputSchema>;

export const AITherapistOutputSchema = z.object({
  response: z.string().describe("Aura's response to the user."),
});

export type AITherapistOutput = z.infer<typeof AITherapistOutputSchema>;
