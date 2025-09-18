'use server';
/**
 * @fileOverview Data Transfer Objects (DTOs) for the analyze-prescription flow.
 *
 * - AnalyzePrescriptionInputSchema - The Zod schema for the input of the analyzePrescription function.
 * - AnalyzePrescriptionInput - The TypeScript type for the input of the analyzePrescription function.
 * - AnalyzePrescriptionOutputSchema - The Zod schema for the output of the analyzePrescription function.
 * - AnalyzePrescriptionOutput - The TypeScript type for the output of the analyzePrescription function.
 */

import {z} from 'genkit';

export const AnalyzePrescriptionInputSchema = z.object({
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
