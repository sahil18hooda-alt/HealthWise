'use server';
/**
 * @fileOverview Checks for potential drug-drug interactions given a list of medications.
 *
 * - checkForMedicationInteractions - A function that takes a list of medications and returns any potential interactions.
 * - CheckForMedicationInteractionsInput - The input type for the checkForMedicationInteractions function.
 * - CheckForMedicationInteractionsOutput - The return type for the checkForMedicationInteractions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CheckForMedicationInteractionsInputSchema = z.object({
  medications: z
    .array(z.string())
    .describe('A list of medications the user is taking.'),
});
export type CheckForMedicationInteractionsInput = z.infer<
  typeof CheckForMedicationInteractionsInputSchema
>;

const CheckForMedicationInteractionsOutputSchema = z.object({
  interactions: z
    .array(z.string())
    .describe('A list of potential drug-drug interactions.'),
});
export type CheckForMedicationInteractionsOutput = z.infer<
  typeof CheckForMedicationInteractionsOutputSchema
>;

export async function checkForMedicationInteractions(
  input: CheckForMedicationInteractionsInput
): Promise<CheckForMedicationInteractionsOutput> {
  return checkForMedicationInteractionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'checkForMedicationInteractionsPrompt',
  input: {schema: CheckForMedicationInteractionsInputSchema},
  output: {schema: CheckForMedicationInteractionsOutputSchema},
  prompt: `You are a pharmacist. Determine if there are any drug-drug interactions for the following list of medications:

Medications: {{#each medications}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

If there are no interactions, return an empty list. Otherwise, list the interactions.`,
});

const checkForMedicationInteractionsFlow = ai.defineFlow(
  {
    name: 'checkForMedicationInteractionsFlow',
    inputSchema: CheckForMedicationInteractionsInputSchema,
    outputSchema: CheckForMedicationInteractionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
