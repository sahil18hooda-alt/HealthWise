import { z } from 'genkit';

const MessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});

export const AITherapistInputSchema = z.object({
  history: z.array(MessageSchema).describe('The conversation history.'),
  newMessage: z.string().describe('The latest message from the user.'),
});
export type AITherapistInput = z.infer<typeof AITherapistInputSchema>;

export const AITherapistOutputSchema = z.string().describe("The AI's response.");
export type AITherapistOutput = z.infer<typeof AITherapistOutputSchema>;
