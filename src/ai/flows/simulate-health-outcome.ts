
'use server';
/**
 * @fileOverview Simulates future health outcomes based on lifestyle changes.
 *
 * - simulateHealthOutcome - A function that handles the health simulation process.
 * - SimulateHealthOutcomeInput - The input type for the simulateHealthOutcome function.
 * - SimulateHealthOutcomeOutput - The return type for the simulateHealthOutcome function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const SimulateHealthOutcomeInputSchema = z.object({
  userProfile: z.object({
    age: z.number().describe('The age of the user.'),
    sex: z.enum(['Male', 'Female', 'Other']).describe('The sex of the user.'),
    weight: z.number().describe('The current weight of the user in kilograms.'),
    conditions: z.array(z.string()).describe('A list of pre-existing medical conditions.'),
  }),
  simulationParameters: z.object({
    dietQuality: z.enum(['Poor', 'Average', 'Good', 'Excellent']).describe('The quality of the user\'s diet.'),
    dailySteps: z.number().describe('The average number of steps the user takes per day.'),
    sleepHours: z.number().describe('The average number of hours the user sleeps per night.'),
    timeframe: z.string().describe('The simulation timeframe, e.g., "1 month", "6 months".').default('3 months'),
  }),
});
export type SimulateHealthOutcomeInput = z.infer<typeof SimulateHealthOutcomeInputSchema>;

export const SimulateHealthOutcomeOutputSchema = z.object({
  projectedWeight: z.number().describe('The user\'s projected weight in kilograms after the simulation period.'),
  projectedBloodPressure: z.string().describe('The user\'s projected blood pressure (e.g., "120/80 mmHg").'),
  projectedMentalHealthScore: z.number().min(0).max(100).describe('A projected mental health and well-being score from 0 to 100.'),
  healthAvatar: z.object({
      status: z.enum(['Healthy', 'Neutral', 'Stressed', 'Unhealthy']).describe('A single-word status for the health avatar based on the overall outcome.'),
      expression: z.enum(['Happy', 'Neutral', 'Tired', 'Sad']).describe('A single-word description of the avatar\'s facial expression.')
  }),
  summary: z.string().describe('A concise, encouraging summary of the likely health outcomes based on the new lifestyle choices.'),
});
export type SimulateHealthOutcomeOutput = z.infer<typeof SimulateHealthOutcomeOutputSchema>;

export async function simulateHealthOutcome(
  input: SimulateHealthOutcomeInput
): Promise<SimulateHealthOutcomeOutput> {
  return simulateHealthOutcomeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'simulateHealthOutcomePrompt',
  input: {schema: SimulateHealthOutcomeInputSchema},
  output: {schema: SimulateHealthOutcomeOutputSchema},
  prompt: `You are a Digital Twin AI, a health simulator that predicts the future health of a user based on lifestyle changes.

  User's Current Health Profile:
  - Age: {{{userProfile.age}}}
  - Sex: {{{userProfile.sex}}}
  - Weight: {{{userProfile.weight}}} kg
  - Conditions: {{#if userProfile.conditions.length}}{{join userProfile.conditions ", "}}{{else}}None{{/if}}

  Proposed Lifestyle Changes (to be simulated over {{{simulationParameters.timeframe}}}):
  - Diet Quality: {{{simulationParameters.dietQuality}}}
  - Daily Steps: {{{simulationParameters.dailySteps}}}
  - Sleep per Night: {{{simulationParameters.sleepHours}}} hours

  Task:
  1.  **Analyze the Inputs**: Consider the user's profile and the proposed changes. Use general public health knowledge (e.g., impact of exercise on weight and blood pressure, effect of sleep on mental health).
  2.  **Project Future Metrics**:
      -   **Weight**: Estimate the likely weight change. A good diet and more steps should decrease weight. A poor diet should increase it.
      -   **Blood Pressure**: Estimate the likely blood pressure. Better diet and exercise improve it. Poor lifestyle worsens it.
      -   **Mental Health Score**: Estimate a score from 0-100. Good sleep and exercise are very positive factors. Poor sleep and diet are negative.
  3.  **Determine Avatar Status**: Based on the overall projected outcome, choose a single status and expression for the 'healthAvatar'.
      -   If projections are very positive: status 'Healthy', expression 'Happy'.
      -   If projections are mixed or neutral: status 'Neutral', expression 'Neutral'.
      -   If projections show some negative trends (e.g., poor sleep): status 'Stressed', expression 'Tired'.
      -   If projections are very negative (e.g., poor diet, no exercise): status 'Unhealthy', expression 'Sad'.
  4.  **Write a Summary**: Provide a short, encouraging summary explaining the key impacts of the simulated lifestyle choices.
  
  Provide your response in the required structured format. Be realistic but positive in your framing.`,
});

const simulateHealthOutcomeFlow = ai.defineFlow(
  {
    name: 'simulateHealthOutcomeFlow',
    inputSchema: SimulateHealthOutcomeInputSchema,
    outputSchema: SimulateHealthOutcomeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

