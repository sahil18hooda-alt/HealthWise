
'use server';
/**
 * @fileOverview Simulates future health outcomes based on lifestyle changes.
 *
 * - simulateHealthOutcome - A function that handles the health simulation process.
 */

import {ai} from '@/ai/genkit';
import { SimulateHealthOutcomeInputSchema, SimulateHealthOutcomeOutputSchema, type SimulateHealthOutcomeInput, type SimulateHealthOutcomeOutput } from './simulate-health-outcome.dtos';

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
