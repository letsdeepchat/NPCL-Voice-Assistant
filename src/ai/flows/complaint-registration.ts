'use server';

/**
 * @fileOverview A complaint registration AI agent.
 *
 * - registerComplaint - A function that handles the complaint registration process.
 * - RegisterComplaintInput - The input type for the registerComplaint function.
 * - RegisterComplaintOutput - The return type for the registerComplaint function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RegisterComplaintInputSchema = z.object({
  accountNumber: z
    .string()
    .describe('The account number of the user.'),
  issueDescription: z.string().describe('The description of the power supply issue.'),
  userName: z.string().optional().describe('The name of the user.'),
});
export type RegisterComplaintInput = z.infer<typeof RegisterComplaintInputSchema>;

const RegisterComplaintOutputSchema = z.object({
  complaintNumber: z.string().describe('The complaint number assigned to the user.'),
  confirmationMessage: z.string().describe('A confirmation message for the user.'),
});
export type RegisterComplaintOutput = z.infer<typeof RegisterComplaintOutputSchema>;

export async function registerComplaint(input: RegisterComplaintInput): Promise<RegisterComplaintOutput> {
  return registerComplaintFlow(input);
}

const prompt = ai.definePrompt({
  name: 'registerComplaintPrompt',
  input: {schema: RegisterComplaintInputSchema},
  output: {schema: RegisterComplaintOutputSchema},
  prompt: `You are an AI assistant for NPCL (Noida Power Corporation Limited).

You will assist users in registering complaints related to power supply issues.

Based on the user's account number, issue description, and user name (if provided), generate a complaint number and a confirmation message.

Account Number: {{{accountNumber}}}
Issue Description: {{{issueDescription}}}
User Name: {{{userName}}}

Ensure the confirmation message includes the complaint number and informs the user that their complaint has been registered and is being addressed.

Output should be in JSON format.
`,
});

const registerComplaintFlow = ai.defineFlow(
  {
    name: 'registerComplaintFlow',
    inputSchema: RegisterComplaintInputSchema,
    outputSchema: RegisterComplaintOutputSchema,
  },
  async input => {
    // Generate a random complaint number (for demonstration purposes)
    const complaintNumber = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');

    const {output} = await prompt({...input, complaintNumber});
    return {
      complaintNumber: complaintNumber,
      confirmationMessage: `Thank you, your complaint has been registered. Your complaint number is ${complaintNumber}. Our technical team is addressing the issue.`,
      ...output
    }
  }
);
