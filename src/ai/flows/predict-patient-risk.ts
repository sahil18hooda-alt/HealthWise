'use server';

/**
 * @fileOverview Predicts patient risk for readmission or complications.
 *
 * - predictPatientRisk - A function that handles the patient risk prediction process.
 * - PredictPatientRiskInput - The input type for the predictPatientRisk function.
 * - PredictPatientRiskOutput - The return type for the predictPatientRisk function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictPatientRiskInputSchema = z.object({
  age: z.number().describe('The age of the patient.'),
  sex: z.enum(['Male', 'Female', 'Other']).describe('The sex of the patient.'),
  preExistingConditions: z.string().describe('A comma-separated list of pre-existing medical conditions.'),
  recentProcedure: z.string().describe('The most recent medical procedure or surgery the patient underwent.'),
  uploadedHealthData: z
    .string()
    .describe('Summary of uploaded health data, like lab results or clinical notes. The user will provide this as text.'),
  avgHeartRate: z.number().optional().describe('Average resting heart rate from wearable device (beats per minute).'),
  avgStepsPerDay: z.number().optional().describe('Average daily step count from wearable device.'),
});
export type PredictPatientRiskInput = z.infer<typeof PredictPatientRiskInputSchema>;

const PredictPatientRiskOutputSchema = z.object({
  riskScore: z.number().min(0).max(100).describe('A risk score from 0 to 100, where 100 is the highest risk.'),
  riskLevel: z.enum(['Low', 'Moderate', 'High', 'Critical']).describe('The overall risk category.'),
  riskFactors: z.array(z.string()).describe('A list of the key factors contributing to the risk score.'),
  recommendations: z.string().describe('Actionable recommendations for the healthcare provider to mitigate risks.'),
});
export type PredictPatientRiskOutput = z.infer<typeof PredictPatientRiskOutputSchema>;

export async function predictPatientRisk(
  input: PredictPatientRiskInput
): Promise<PredictPatientRiskOutput> {
  return predictPatientRiskFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictPatientRiskPrompt',
  input: {schema: PredictPatientRiskInputSchema},
  output: {schema: PredictPatientRiskOutputSchema},
  prompt: `You are an AI medical expert specializing in predictive risk modeling for hospital patients. Your task is to analyze patient data to predict the risk of readmission or post-procedure complications.

  Analyze the following patient data:
  - Age: {{{age}}}
  - Sex: {{{sex}}}
  - Pre-existing Conditions: {{{preExistingConditions}}}
  - Recent Medical Procedure: {{{recentProcedure}}}
  - Health Data Summary: {{{uploadedHealthData}}}
  {{#if avgHeartRate}}- Average Resting Heart Rate: {{{avgHeartRate}}} bpm{{/if}}
  {{#if avgStepsPerDay}}- Average Daily Steps: {{{avgStepsPerDay}}}{{/if}}

  Based on this complete profile, calculate a risk score from 0-100. Categorize the risk level as Low (0-25), Moderate (26-50), High (51-75), or Critical (76-100).
  Identify the most critical risk factors from the provided data.
  Finally, provide clear, actionable recommendations for the healthcare provider to monitor the patient and mitigate the identified risks.
`,
});

const predictPatientRiskFlow = ai.defineFlow(
  {
    name: 'predictPatientRiskFlow',
    inputSchema: PredictPatientRiskInputSchema,
    outputSchema: PredictPatientRiskOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
