'use server';

/**
 * @fileOverview A voice assistant AI agent that routes user requests to other flows.
 *
 * - voiceAssistant - A function that handles the voice assistant process.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {
  handlePowerOutageQuery,
  handleRegisterComplaint,
  handleComplaintStatusCheck,
} from '@/app/actions';

const VoiceAssistantInputSchema = z.object({
  command: z.string().describe('The user\'s voice command.'),
});
type VoiceAssistantInput = z.infer<typeof VoiceAssistantInputSchema>;

const VoiceAssistantOutputSchema = z.object({
  responseText: z.string().describe('The response to be spoken to the user.'),
  action: z
    .enum(['powerOutageQuery', 'registerComplaint', 'complaintStatusCheck', 'unknown'])
    .describe('The action to take.'),
  extractedData: z.any().optional().describe('Data extracted from the command.'),
});
type VoiceAssistantOutput = z.infer<typeof VoiceAssistantOutputSchema>;

export async function voiceAssistant(
  input: VoiceAssistantInput
): Promise<VoiceAssistantOutput> {
  return voiceAssistantFlow(input);
}

const voiceAssistantFlow = ai.defineFlow(
  {
    name: 'voiceAssistantFlow',
    inputSchema: VoiceAssistantInputSchema,
    outputSchema: VoiceAssistantOutputSchema,
  },
  async input => {
    const {output} = await ai.generate({
      prompt: `You are a voice assistant for NPCL. Your task is to understand the user's command and determine which action to take.
The available actions are: 'powerOutageQuery', 'registerComplaint', 'complaintStatusCheck'.
If you cannot determine the action, use 'unknown'.
Extract any relevant information from the command, like account number, address, complaint number, or issue description.

Command: "${input.command}"

Based on the command, what action should be taken and what data is available?`,
      output: {
        schema: z.object({
          action: z.enum([
            'powerOutageQuery',
            'registerComplaint',
            'complaintStatusCheck',
            'unknown',
          ]),
          extractedData: z
            .object({
              accountNumber: z.string().optional(),
              address: z.string().optional(),
              issueDescription: z.string().optional(),
              complaintNumber: z.string().optional(),
            })
            .optional(),
        }),
      },
      model: 'googleai/gemini-2.5-flash',
    });

    if (!output) {
      return {
        action: 'unknown',
        responseText: "I'm sorry, I couldn't process your request.",
      };
    }
    const {action, extractedData} = output;

    if (action === 'unknown') {
      return {
        action: 'unknown',
        responseText:
          "I'm sorry, I didn't understand that. Please try again.",
      };
    }
    
    // In a real app, you would have more robust logic to handle missing data,
    // like asking the user for more information.
    // For this prototype, we'll call the handlers directly if we have some data.

    let result: {success: boolean; data?: any; error?: string};
    try {
      switch (action) {
        case 'powerOutageQuery':
          if (!extractedData?.accountNumber && !extractedData?.address) {
            return { action: 'powerOutageQuery', responseText: 'Please provide your account number or address.' };
          }
          result = await handlePowerOutageQuery({
            accountNumber: extractedData?.accountNumber || '',
            address: extractedData?.address || '',
          });
          return {
            action,
            responseText: result.success ? result.data.outageStatus : (result.error || 'An error occurred.'),
            extractedData,
          };
        case 'registerComplaint':
           if (!extractedData?.accountNumber || !extractedData?.issueDescription) {
            return { action: 'registerComplaint', responseText: 'Please provide your account number and a description of the issue.' };
          }
          result = await handleRegisterComplaint({
            accountNumber: extractedData?.accountNumber || '',
            issueDescription: extractedData?.issueDescription || '',
          });
          return {
            action,
            responseText: result.success ? result.data.confirmationMessage : (result.error || 'An error occurred.'),
            extractedData,
          };
        case 'complaintStatusCheck':
          if (!extractedData?.complaintNumber) {
            return { action: 'complaintStatusCheck', responseText: 'Please provide your complaint number.' };
          }
          result = await handleComplaintStatusCheck({
            complaintNumber: extractedData?.complaintNumber || '',
          });
          return {
            action,
            responseText: result.success ? `Status for complaint #${extractedData?.complaintNumber}: ${result.data.status}` : (result.error || 'An error occurred.'),
            extractedData,
          };
        default:
          return {
            action: 'unknown',
            responseText: "I'm sorry, I didn't understand that.",
          };
      }
    } catch (e: any) {
        return {
            action: 'unknown',
            responseText: "An error occurred while processing your request.",
        };
    }
  }
);
