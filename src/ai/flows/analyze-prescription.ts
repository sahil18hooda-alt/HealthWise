'use server';
/**
 * @fileOverview Analyzes an uploaded prescription image to extract medication details and generate a schedule.
 *
 * - analyzePrescription - A function that handles the prescription analysis process.
 */

import {ai} from '@/ai/genkit';
import { AnalyzePrescriptionInputSchema, AnalyzePrescriptionOutputSchema, type AnalyzePrescriptionInput, type AnalyzePrescriptionOutput } from './analyze-prescription.dtos';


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
