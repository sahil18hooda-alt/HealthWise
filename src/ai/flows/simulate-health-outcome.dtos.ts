'use server';
/**
 * @fileOverview Data Transfer Objects for the simulateHealthOutcome flow.
 */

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
