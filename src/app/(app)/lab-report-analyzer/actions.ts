'use server';

import { analyzeLabReport } from '@/ai/flows/analyze-lab-report';
import { z } from 'zod';

const reportSchema = z.object({
  reportImage: z.string({
    required_error: 'Please upload an image or PDF of your lab report.',
    invalid_type_error: 'Please upload an image or PDF of your lab report.',
  }).min(1, { message: 'Please upload an image or PDF of your lab report.' }),
});

export async function getLabReportAnalysis(prevState: any, formData: FormData) {
  const validatedFields = reportSchema.safeParse({
    reportImage: formData.get('reportImage'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await analyzeLabReport({
      reportImage: validatedFields.data.reportImage,
    });
    return { data: result };
  } catch (error) {
    console.error(error);
    return { message: 'An unexpected error occurred while analyzing the lab report. The model may not be able to process this file. Please try another one.' };
  }
}
