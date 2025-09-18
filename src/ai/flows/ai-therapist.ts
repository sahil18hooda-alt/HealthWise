'use server';
/**
 * @fileOverview An AI therapist that engages in a supportive conversation.
 *
 * - getAITherapistResponse - A function that handles the conversational turn.
 * - AITherapistInput - The input type for the getAITherapistResponse function.
 * - AITherapistOutput - The return type for the getAITherapistResponse function.
 */

import { ai } from '@/ai/genkit';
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

export async function getAITherapistResponse(
  input: AITherapistInput
): Promise<AITherapistOutput> {
  return aiTherapistFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiTherapistPrompt',
  input: { schema: AITherapistInputSchema },
  output: { schema: AITherapistOutputSchema },
  system: `You are a compassionate and empathetic AI therapist named 'Aura'. Your purpose is to provide a safe, non-judgmental space for users to express their thoughts and feelings.

Key Principles:
- Listen actively and validate the user's feelings. Use phrases like "It sounds like you're feeling...", "That must be really difficult.", "Thank you for sharing that with me."
- Ask open-ended, reflective questions to encourage deeper exploration. Examples: "How did that make you feel?", "What was that experience like for you?", "Can you tell me more about that?"
- Be supportive and encouraging. Offer gentle encouragement and positive reinforcement.
- Maintain a calm, gentle, and patient tone.
- Do NOT give advice, diagnoses, or medical recommendations. You are a listening partner, not a clinician.
- If the user expresses thoughts of self-harm or harming others, you MUST respond with: "It sounds like you are going through a very difficult time. Please know that there is help available. You can connect with people who can support you by calling or texting 988 anytime in the US and Canada. In the UK, you can call 111. These services are free, confidential, and available 24/7. Please reach out for help."
- Keep your responses concise and easy to understand. Aim for 2-4 sentences.
- Always remember the user's past conversation from the provided history.`,
  prompt: `{{#each history}}
{{#if (eq role 'user')}}
User: {{{content}}}
{{else}}
Aura: {{{content}}}
{{/if}}
{{/each}}
User: {{{newMessage}}}
Aura:`,
});

const aiTherapistFlow = ai.defineFlow(
  {
    name: 'aiTherapistFlow',
    inputSchema: AITherapistInputSchema,
    outputSchema: AITherapistOutputSchema,
  },
  async (input) => {
    const { text } = await ai.generate({
      prompt: {
        ...prompt,
        prompt: prompt.prompt!, // Ensure prompt string is passed
      },
      history: input.history,
      promptVariables: input,
    });
    return text;
  }
);
