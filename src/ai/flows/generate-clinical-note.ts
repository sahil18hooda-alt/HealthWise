'use server';
/**
 * @fileOverview Converts a patient-doctor conversation into a structured clinical note (SOAP format).
 *
 * - generateClinicalNote - A function that handles the note generation process.
 * - GenerateClinicalNoteInput - The input type for the generateClinicalNote function.
 * - GenerateClinicalNoteOutput - The return type for the generateClinicalNote function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateClinicalNoteInputSchema = z.object({
  conversation: z
    .string()
    .describe('The transcript of the conversation between a patient and a doctor.'),
});
export type GenerateClinicalNoteInput = z.infer<typeof GenerateClinicalNoteInputSchema>;

const GenerateClinicalNoteOutputSchema = z.object({
  subjective: z.string().describe("The patient's subjective complaints and history of present illness."),
  objective: z.string().describe('The objective findings from the physical examination and any diagnostic data.'),
  assessment: z.string().describe('The primary diagnosis or differential diagnoses.'),
  plan: z.string().describe('The treatment plan, including any further tests, medications, or follow-up instructions.'),
});
export type GenerateClinicalNoteOutput = z.infer<typeof GenerateClinicalNoteOutputSchema>;

export async function generateClinicalNote(
  input: GenerateClinicalNoteInput
): Promise<GenerateClinicalNoteOutput> {
  return generateClinicalNoteFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateClinicalNotePrompt',
  input: {schema: GenerateClinicalNoteInputSchema},
  output: {schema: GenerateClinicalNoteOutputSchema},
  prompt: `You are an expert medical scribe. Your task is to analyze the following patient-doctor conversation and convert it into a structured clinical note in the SOAP (Subjective, Objective, Assessment, Plan) format.

  Conversation Transcript:
  {{{conversation}}}

  Extract the relevant information and structure it according to the SOAP format.
  - Subjective: What the patient reports (symptoms, feelings, history).
  - Objective: Factual, observable data (vital signs, exam findings, lab results mentioned).
  - Assessment: The doctor's diagnosis or assessment of the conditions.
  - Plan: The proposed treatment, tests, referrals, or follow-up.
`,
});

const generateClinicalNoteFlow = ai.defineFlow(
  {
    name: 'generateClinicalNoteFlow',
    inputSchema: GenerateClinicalNoteInputSchema,
    outputSchema: GenerateClinicalNoteOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
