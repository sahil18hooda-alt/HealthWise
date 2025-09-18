
'use server';
/**
 * @fileOverview Generates personalized health advice based on environmental data and user profile.
 *
 * - getHealthAdvice - A function that returns personalized health recommendations.
 */

import {ai} from '@/ai/genkit';
import { GetHealthAdviceInputSchema, GetHealthAdviceOutputSchema } from './get-health-advice.dtos';
import type { GetHealthAdviceInput, GetHealthAdviceOutput } from './get-health-advice.dtos';


export async function getHealthAdvice(
  input: GetHealthAdviceInput
): Promise<GetHealthAdviceOutput> {
  return getHealthAdviceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getHealthAdvicePrompt',
  input: {schema: GetHealthAdviceInputSchema},
  output: {schema: GetHealthAdviceOutputSchema},
  prompt: `You are an AI health assistant. Your task is to provide personalized, actionable health advice based on a user's health profile and current environmental data. The overall risk level has already been calculated.

  User Profile:
  - Age: {{{userProfile.age}}}
  - Pre-existing Conditions: {{#each userProfile.conditions}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

  Environmental Data for {{{environmentalData.location}}}:
  - Air Quality (AQI): {{{environmentalData.airQuality.value}}} ({{{environmentalData.airQuality.category}}})
  - Pollen Count: {{{environmentalData.pollen.value}}} ({{{environmentalData.pollen.category}}})
  - UV Index: {{{environmentalData.uvIndex.value}}} ({{{environmentalData.uvIndex.category}}})

  Calculated Risk Level: {{{riskLevel}}}

  Based on this information, provide a concise, actionable "advice" (e.g., "Consider wearing a mask outdoors today.") and a "detailedExplanation" that explains the reasoning in 1-2 sentences. Focus on the most significant risk factor. For example, if the user is asthmatic and AQI is high, focus on that.
  `,
});

const getHealthAdviceFlow = ai.defineFlow(
  {
    name: 'getHealthAdviceFlow',
    inputSchema: GetHealthAdviceInputSchema,
    outputSchema: GetHealthAdviceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
