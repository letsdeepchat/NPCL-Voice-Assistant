// This is a server-side file.
'use server';

/**
 * @fileOverview This file defines a Genkit flow for checking the status of registered complaints.
 *
 * - complaintStatusCheck - A function that checks the status of a complaint.
 * - ComplaintStatusCheckInput - The input type for the complaintStatusCheck function.
 * - ComplaintStatusCheckOutput - The return type for the complaintStatusCheck function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ComplaintStatusCheckInputSchema = z.object({
  complaintNumber: z.string().describe('The complaint number to check.'),
});
export type ComplaintStatusCheckInput = z.infer<typeof ComplaintStatusCheckInputSchema>;

const ComplaintStatusCheckOutputSchema = z.object({
  status: z.string().describe('The status of the complaint.'),
});
export type ComplaintStatusCheckOutput = z.infer<typeof ComplaintStatusCheckOutputSchema>;

export async function complaintStatusCheck(input: ComplaintStatusCheckInput): Promise<ComplaintStatusCheckOutput> {
  return complaintStatusCheckFlow(input);
}

const complaintStatusCheckPrompt = ai.definePrompt({
  name: 'complaintStatusCheckPrompt',
  input: {schema: ComplaintStatusCheckInputSchema},
  output: {schema: ComplaintStatusCheckOutputSchema},
  prompt: `You are an AI assistant for NPCL (Noida Power Corporation Limited).
  A user has provided their complaint number. Check the status of the complaint and respond with the status.
  Complaint Number: {{{complaintNumber}}}
  Given the complaint number, respond with the current status of the complaint.`,
});

const complaintStatusCheckFlow = ai.defineFlow(
  {
    name: 'complaintStatusCheckFlow',
    inputSchema: ComplaintStatusCheckInputSchema,
    outputSchema: ComplaintStatusCheckOutputSchema,
  },
  async input => {
    const {output} = await complaintStatusCheckPrompt(input);
    return output!;
  }
);
