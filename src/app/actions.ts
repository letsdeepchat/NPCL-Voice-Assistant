"use server";

import { powerOutageQuery } from '@/ai/flows/power-outage-query';
import { registerComplaint } from '@/ai/flows/complaint-registration';
import { complaintStatusCheck } from '@/ai/flows/complaint-status-check';
import { voiceAssistant } from '@/ai/flows/voice-assistant-flow';
import { textToSpeech } from '@/ai/flows/text-to-speech-flow';
import { z } from 'zod';

const PowerOutageQueryInputSchema = z.object({
  accountNumber: z.string(),
  address: z.string(),
});

const RegisterComplaintInputSchema = z.object({
  accountNumber: z.string(),
  issueDescription: z.string(),
  userName: z.string().optional(),
});

const ComplaintStatusCheckInputSchema = z.object({
  complaintNumber: z.string(),
});

const VoiceAssistantInputSchema = z.object({
  command: z.string(),
});

const TextToSpeechInputSchema = z.object({
    text: z.string(),
    voice: z.string().optional(),
});


export async function handlePowerOutageQuery(input: z.infer<typeof PowerOutageQueryInputSchema>) {
  try {
    const result = await powerOutageQuery(input);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to query outage status. Please try again.' };
  }
}

export async function handleRegisterComplaint(input: z.infer<typeof RegisterComplaintInputSchema>) {
  try {
    const result = await registerComplaint(input);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to register complaint. Please try again.' };
  }
}

export async function handleComplaintStatusCheck(input: z.infer<typeof ComplaintStatusCheckInputSchema>) {
  try {
    const result = await complaintStatusCheck(input);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to check complaint status. Please try again.' };
  }
}

export async function handleVoiceAssistant(input: z.infer<typeof VoiceAssistantInputSchema>) {
  try {
    const result = await voiceAssistant(input);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to process voice command. Please try again.' };
  }
}

export async function handleTextToSpeech(input: z.infer<typeof TextToSpeechInputSchema>) {
    try {
        const result = await textToSpeech(input);
        return { success: true, data: result };
    } catch (error) {
        console.error(error);
        return { success: false, error: 'Failed to generate audio. Please try again.' };
    }
}
