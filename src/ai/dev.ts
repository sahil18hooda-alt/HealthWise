import { config } from 'dotenv';
config();

import '@/ai/flows/check-for-medication-interactions.ts';
import '@/ai/flows/analyze-symptoms-and-suggest-conditions.ts';