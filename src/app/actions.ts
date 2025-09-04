"use server";

import {
  powerOutageQuery,
  type PowerOutageQueryInput,
} from '@/ai/flows/power-outage-query';
import {
  registerComplaint,
  type RegisterComplaintInput,
} from '@/ai/flows/complaint-registration';
import {
  complaintStatusCheck,
  type ComplaintStatusCheckInput,
} from '@/ai/flows/complaint-status-check';
import {
  voiceAssistant,
  type VoiceAssistantInput,
} from '@/ai/flows/voice-assistant-flow';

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
