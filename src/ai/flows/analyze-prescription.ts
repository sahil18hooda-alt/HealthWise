'use server';
/**
 * @fileOverview Analyzes an uploaded prescription image to extract medication details and generate a schedule.
 *
 * - analyzePrescription - A function that handles the prescription analysis process.
 * - AnalyzePrescriptionInput - The input type for the analyzePrescription function.
 * - AnalyzePrescriptionOutput - The return type for the analyzePrescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzePrescriptionInputSchema = z.object({
  prescriptionImage: z
    .string()
    .describe(
      "A photo of a medical prescription, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzePrescriptionInput = z.infer<typeof AnalyzePrescriptionInputSchema>;


const MedicationSchema = z.object({
    id: z.string().describe("A unique ID for this medication entry, can be a slugified version of the name."),
    name: z.string().describe("The name of the medication."),
    dosage: z.string().describe("The dosage of the medication (e.g., '500 mg', '1 tablet')."),
    frequency: z.string().describe("How often the medication should be taken (e.g., 'Twice a day', 'Once daily at night')."),
    timing: z.array(z.string()).describe("An array of specific times of day to take the medication, (e.g., ['Morning', 'Evening'], ['Bedtime'])."),
});

export const AnalyzePrescriptionOutputSchema = z.object({
  medications: z.array(MedicationSchema).describe("A list of medications extracted from the prescription."),
});
export type AnalyzePrescriptionOutput = z.infer<typeof AnalyzePrescriptionOutputSchema>;

export async function analyzePrescription(
  input: AnalyzePrescriptionInput
): Promise<AnalyzePrescriptionOutput> {
  return analyzePrescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzePrescriptionPrompt',
  input: {schema: AnalyzePrescriptionInputSchema},
  output: {schema: AnalyzePrescriptionOutputSchema},
  prompt: `You are an expert medical AI specializing in reading and interpreting medical prescriptions. Your task is to perform OCR on the provided image of a prescription, extract the full list of medications, their dosages, and their prescribed frequency, and then generate a structured schedule.

  Here is the prescription image:
  {{media url=prescriptionImage}}

  Please perform the following steps:
  1.  **Extract Medication Details**: Carefully read the image and identify each medication. For each one, extract:
      - The **name** of the drug.
      - The **dosage** (e.g., "500 mg", "1 tablet").
      - The **frequency** or instructions (e.g., "1-0-1", "twice a day", "in the morning", "at bedtime").

  2.  **Generate a Schedule**: Based on the frequency, determine the specific timing for each medication. Use clear, common terms like 'Morning', 'Afternoon', 'Evening', 'Bedtime'.
      - "1-0-0" means 'Morning'.
      - "0-1-0" means 'Afternoon'.
      - "0-0-1" means 'Evening' or 'Bedtime'.
      - "1-0-1" means ['Morning', 'Evening'].
      - "1-1-1" means ['Morning', 'Afternoon', 'Evening'].
      - "Once daily" can be inferred based on context (e.g., 'at night' -> 'Bedtime').
      - "Twice daily" implies ['Morning', 'Evening'].

  3.  **Format the Output**: Structure the extracted information into the required JSON format. Generate a unique 'id' for each medication.
  
  **IMPORTANT**: Be precise. Accurately transcribe all medication details from the image.`,
});

const analyzePrescriptionFlow = ai.defineFlow(
  {
    name: 'analyzePrescriptionFlow',
    inputSchema: AnalyzePrescriptionInputSchema,
    outputSchema: AnalyzePrescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
