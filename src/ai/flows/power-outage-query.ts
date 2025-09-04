'use server';
/**
 * @fileOverview A power outage query AI agent.
 *
 * - powerOutageQuery - A function that handles the power outage query process.
 * - PowerOutageQueryInput - The input type for the powerOutageQuery function.
 * - PowerOutageQueryOutput - The return type for the powerOutageQuery function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PowerOutageQueryInputSchema = z.object({
  accountNumber: z.string().describe('The account number of the user.'),
  address: z.string().describe('The address of the user.'),
});
export type PowerOutageQueryInput = z.infer<typeof PowerOutageQueryInputSchema>;

const PowerOutageQueryOutputSchema = z.object({
  outageStatus: z.string().describe('The status of the power outage in the user\'s area.'),
});
export type PowerOutageQueryOutput = z.infer<typeof PowerOutageQueryOutputSchema>;

export async function powerOutageQuery(input: PowerOutageQueryInput): Promise<PowerOutageQueryOutput> {
  return powerOutageQueryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'powerOutageQueryPrompt',
  input: {schema: PowerOutageQueryInputSchema},
  output: {schema: PowerOutageQueryOutputSchema},
  prompt: `You are an AI assistant for NPCL (Noida Power Corporation Limited). A user is asking about a power outage in their area.

  Based on the account number {{{accountNumber}}} or address {{{address}}}, determine if there is a power outage in the user's area and provide the outage status.
  If there is no outage, state that there is no outage.
  If you cannot find the outage status, ask the user to provide more information.
  Always respond in a helpful and informative manner.
  `,
});

const powerOutageQueryFlow = ai.defineFlow(
  {
    name: 'powerOutageQueryFlow',
    inputSchema: PowerOutageQueryInputSchema,
    outputSchema: PowerOutageQueryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
