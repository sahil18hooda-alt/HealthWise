'use server';
/**
 * @fileOverview Confirms if an image of a pill matches the prescribed medication.
 *
 * - confirmPill - A function that handles the pill confirmation process.
 * - ConfirmPillInput - The input type for the confirmPill function.
 * - ConfirmPillOutput - The return type for the confirmPill function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ConfirmPillInputSchema = z.object({
  pillImage: z
    .string()
    .describe(
      "A photo of a pill, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  expectedMedication: z.string().describe("The name and dosage of the medication that is expected (e.g., 'Metformin 500mg')."),
});
export type ConfirmPillInput = z.infer<typeof ConfirmPillInputSchema>;

const ConfirmPillOutputSchema = z.object({
    isMatch: z.boolean().describe("A boolean indicating if the pill in the image is a likely match for the expected medication."),
    confidence: z.enum(['High', 'Medium', 'Low', 'Uncertain']).describe("The confidence level of the match assessment."),
    reasoning: z.string().describe("A brief explanation for the decision, mentioning visual characteristics like color, shape, and any imprints if visible."),
});
export type ConfirmPillOutput = z.infer<typeof ConfirmPillOutputSchema>;

export async function confirmPill(
  input: ConfirmPillInput
): Promise<ConfirmPillOutput> {
  return confirmPillFlow(input);
}

const prompt = ai.definePrompt({
  name: 'confirmPillPrompt',
  input: {schema: ConfirmPillInputSchema},
  output: {schema: ConfirmPillOutputSchema},
  prompt: `You are an AI pill identifier. Your task is to analyze an image of a pill and determine if it matches the expected medication.

  The user is supposed to be taking: **{{{expectedMedication}}}**

  Here is the image of the pill they are holding:
  {{media url=pillImage}}

  Perform the following steps:
  1.  **Analyze the Image**: Examine the pill's visual characteristics: shape, color, size, and any visible imprints (text or numbers).
  2.  **Compare with Knowledge**: Based on your knowledge of pharmaceuticals, compare the visual characteristics of the pill in the image with the typical appearance of the expected medication, '{{{expectedMedication}}}'.
  3.  **Make a Determination**:
      - If the visual characteristics strongly match, set 'isMatch' to true and confidence to 'High'.
      - If there is a reasonable similarity but not a perfect match, set 'isMatch' to true and confidence to 'Medium'.
      - If it looks different, set 'isMatch' to false and confidence to 'Low' or 'Uncertain'.
  4.  **Provide Reasoning**: Briefly explain your decision. For example, "This appears to be a white, oval tablet, which is consistent with Metformin 500mg," or "This pill is round and blue, which does not match the typical appearance of Metformin 500mg."

  **IMPORTANT**: This is a tool to assist and not a replacement for a pharmacist. Your reasoning should be cautious. If the image is blurry or the pill is obscured, state that you are 'Uncertain'.`,
});

const confirmPillFlow = ai.defineFlow(
  {
    name: 'confirmPillFlow',
    inputSchema: ConfirmPillInputSchema,
    outputSchema: ConfirmPillOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
