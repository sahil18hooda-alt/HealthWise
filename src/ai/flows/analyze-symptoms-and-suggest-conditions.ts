'use server';

/**
 * @fileOverview Analyzes user-inputted symptoms to predict possible conditions and triage urgency.
 *
 * - analyzeSymptomsAndSuggestConditions - A function that handles the symptom analysis process.
 * - AnalyzeSymptomsAndSuggestConditionsInput - The input type for the analyzeSymptomsAndSuggestConditions function.
 * - AnalyzeSymptomsAndSuggestConditionsOutput - The return type for the analyzeSymptomsAndSuggestConditions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeSymptomsAndSuggestConditionsInputSchema = z.object({
  symptoms: z.string().describe('The symptoms described by the user (text or voice).'),
});
export type AnalyzeSymptomsAndSuggestConditionsInput = z.infer<typeof AnalyzeSymptomsAndSuggestConditionsInputSchema>;

const AnalyzeSymptomsAndSuggestConditionsOutputSchema = z.object({
  possibleConditions: z.array(z.string()).describe('A list of possible medical conditions based on the symptoms.'),
  triageUrgency: z
    .enum(['low', 'medium', 'high'])
    .describe('The urgency level for seeking medical attention (low, medium, or high).'),
  doctorRecommendations: z.string().describe('Recommendations for the user regarding seeking medical attention.'),
});
export type AnalyzeSymptomsAndSuggestConditionsOutput = z.infer<typeof AnalyzeSymptomsAndSuggestConditionsOutputSchema>;

export async function analyzeSymptomsAndSuggestConditions(
  input: AnalyzeSymptomsAndSuggestConditionsInput
): Promise<AnalyzeSymptomsAndSuggestConditionsOutput> {
  return analyzeSymptomsAndSuggestConditionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeSymptomsAndSuggestConditionsPrompt',
  input: {schema: AnalyzeSymptomsAndSuggestConditionsInputSchema},
  output: {schema: AnalyzeSymptomsAndSuggestConditionsOutputSchema},
  prompt: `You are an AI assistant designed to analyze symptoms provided by a user and suggest possible medical conditions and a triage urgency level.

  Analyze the following symptoms:
  Symptoms: {{{symptoms}}}

  Based on the symptoms, provide a list of possible medical conditions, a triage urgency level (low, medium, or high), and doctor recommendations.
  Triage urgency should be determined based on the severity and potential risk associated with the described symptoms.

  Ensure that the output is structured according to the AnalyzeSymptomsAndSuggestConditionsOutputSchema with possibleConditions, triageUrgency, and doctorRecommendations.
`,
});

const analyzeSymptomsAndSuggestConditionsFlow = ai.defineFlow(
  {
    name: 'analyzeSymptomsAndSuggestConditionsFlow',
    inputSchema: AnalyzeSymptomsAndSuggestConditionsInputSchema,
    outputSchema: AnalyzeSymptomsAndSuggestConditionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
