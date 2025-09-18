'use server';
/**
 * @fileOverview Analyzes an uploaded lab test report image to provide a health summary.
 *
 * - analyzeLabReport - A function that handles the lab report analysis process.
 * - AnalyzeLabReportInput - The input type for the analyzeLabReport function.
 * - AnalyzeLabReportOutput - The return type for the analyzeLabReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeLabReportInputSchema = z.object({
  reportImage: z
    .string()
    .describe(
      "A photo of a lab test report, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeLabReportInput = z.infer<typeof AnalyzeLabReportInputSchema>;

const AnalyzedMetricSchema = z.object({
    metric: z.string().describe("The name of the metric being analyzed (e.g., 'Hemoglobin', 'LDL Cholesterol')."),
    value: z.string().describe("The user's value for the metric as a string (e.g., '14.5 g/dL')."),
    status: z.enum(['Normal', 'Low', 'High', 'Abnormal']).describe("The status of the metric compared to the normal range."),
    interpretation: z.string().describe("A brief interpretation of this specific metric's result."),
});

const AnalyzeLabReportOutputSchema = z.object({
  isHealthy: z.boolean().describe('A boolean indicating if the overall report appears to be normal.'),
  summary: z.string().describe('A concise, one-paragraph summary of the overall lab report findings.'),
  analyzedMetrics: z.array(AnalyzedMetricSchema).describe("A list of key metrics extracted and analyzed from the report."),
  recommendations: z.string().describe('Actionable recommendations for the user based on the report, focusing on diet, lifestyle, and when to consult a doctor.'),
});
export type AnalyzeLabReportOutput = z.infer<typeof AnalyzeLabReportOutputSchema>;

export async function analyzeLabReport(
  input: AnalyzeLabReportInput
): Promise<AnalyzeLabReportOutput> {
  return analyzeLabReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeLabReportPrompt',
  input: {schema: AnalyzeLabReportInputSchema},
  output: {schema: AnalyzeLabReportOutputSchema},
  prompt: `You are an expert AI medical assistant specializing in analyzing lab test reports. Your task is to perform OCR on the provided image of a lab report, interpret the results, and provide a clear, easy-to-understand summary for the user.

  Here is the lab report image:
  {{media url=reportImage}}

  Please perform the following steps:
  1.  **Extract Data**: Read the text and values for key metrics from the image. Pay attention to metrics, their values, units, and any provided reference ranges.
  2.  **Analyze Metrics**: For each key metric, compare the user's value to the standard reference ranges. Determine if the value is 'Normal', 'Low', 'High', or 'Abnormal'. Provide a brief, simple interpretation for each.
  3.  **Create a Summary**: Write a concise, one-paragraph summary of the overall findings. State whether the report appears generally healthy or if there are areas of concern.
  4.  **Determine Overall Health Status**: Set the 'isHealthy' flag to true if all key metrics are within normal ranges, and false otherwise.
  5.  **Provide Recommendations**: Based on the results, offer actionable recommendations. This should include diet, lifestyle, and clear advice on when to consult a healthcare professional.

  **IMPORTANT**: Your response MUST be for informational purposes only and NOT be considered a substitute for professional medical advice. Always include a disclaimer for the user to consult a doctor.`,
});

const analyzeLabReportFlow = ai.defineFlow(
  {
    name: 'analyzeLabReportFlow',
    inputSchema: AnalyzeLabReportInputSchema,
    outputSchema: AnalyzeLabReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
