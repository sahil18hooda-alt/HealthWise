import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

export const ai = genkit({
  plugins: [
    googleAI({
      // IMPORTANT: It is not recommended to hardcode API keys in production.
      // Use environment variables or other secure methods to handle API keys.
      apiKey: 'AIzaSyA2rbSEjB6lfexVw9UvWWm91zI6liPqKAM',
    }),
  ],
  model: 'googleai/gemini-2.5-flash',
});
