import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

export const ai = genkit({
  plugins: [googleAI({apiKey: 'AIzaSyA2rbSEjB6lfexVw9UvWWm91zI6liPqKAM'})],
  model: 'googleai/gemini-2.5-flash',
});
