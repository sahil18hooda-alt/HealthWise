'use server';
/**
 * @fileOverview Generates personalized health advice based on environmental data and user profile.
 *
 * - getHealthAdvice - A function that returns personalized health recommendations.
 * - GetHealthAdviceInput - The input type for the getHealthAdvice function.
 * - GetHealthAdviceOutput - The return type for the getHealthAdvice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const GetHealthAdviceInputSchema = z.object({
  userProfile: z.object({
    age: z.number(),
    conditions: z.array(z.string()),
  }),
  environmentalData: z.object({
    location: z.string(),
    airQuality: z.object({
        value: z.number(),
        category: z.string(),
    }),
    pollen: z.object({
        value: z.number(),
        category: z.string(),
    }),
    uvIndex: z.object({
        value: z.number(),
        category: z.string(),
    }),
  }),
  riskLevel: z.enum(['Low', 'Moderate', 'High', 'Critical']),
});
export type GetHealthAdviceInput = z.infer<typeof GetHealthAdviceInputSchema>;

export const GetHealthAdviceOutputSchema = z.object({
  advice: z.string().describe("A short, actionable piece of health advice for the user based on their profile and the current environmental risks."),
  detailedExplanation: z.string().describe("A slightly more detailed explanation of why the advice is being given, referencing the specific environmental factors and user health conditions."),
});
export type GetHealthAdviceOutput = z.infer<typeof GetHealthAdviceOutputSchema>;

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
