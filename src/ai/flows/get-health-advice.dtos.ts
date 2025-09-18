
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
