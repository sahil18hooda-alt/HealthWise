import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

export const ai = genkit({
  plugins: [googleAI({apiKey: 'AIzaSyAyhdMiy2_tz_1XbrrpoufDJERiGRXkT74'})],
  model: 'googleai/gemini-2.5-flash',
});
