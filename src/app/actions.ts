"use server";

import { powerOutageQuery } from '@/ai/flows/power-outage-query';
import { registerComplaint } from '@/ai/flows/complaint-registration';
import { complaintStatusCheck } from '@/ai/flows/complaint-status-check';
import { voiceAssistant } from '@/ai/flows/voice-assistant-flow';
import { z } from 'zod';

// Zod schemas for input validation, to be used within the action handlers.
const PowerOutageQueryInputSchema = z.object({
  accountNumber: z.string(),
  address: z.string(),
});
type PowerOutageQueryInput = z.infer<typeof PowerOutageQueryInputSchema>;

const RegisterComplaintInputSchema = z.object({
  accountNumber: z.string(),
  issueDescription: z.string(),
  userName: z.string().optional(),
});
type RegisterComplaintInput = z.infer<typeof RegisterComplaintInputSchema>;

const ComplaintStatusCheckInputSchema = z.object({
  complaintNumber: z.string(),
});
type ComplaintStatusCheckInput = z.infer<typeof ComplaintStatusCheckInputSchema>;

const VoiceAssistantInputSchema = z.object({
  command: z.string(),
});
type VoiceAssistantInput = z.infer<typeof VoiceAssistantInputSchema>;


export async function handlePowerOutageQuery(input: PowerOutageQueryInput) {
  try {
    const result = await powerOutageQuery(input);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to query outage status. Please try again.' };
  }
}

export async function handleRegisterComplaint(input: RegisterComplaintInput) {
  try {
    const result = await registerComplaint(input);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to register complaint. Please try again.' };
  }
}

export async function handleComplaintStatusCheck(input: ComplaintStatusCheckInput) {
  try {
    const result = await complaintStatusCheck(input);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to check complaint status. Please try again.' };
  }
}

export async function handleVoiceAssistant(input: VoiceAssistantInput) {
  try {
    const result = await voiceAssistant(input);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to process voice command. Please try again.' };
  }
}
