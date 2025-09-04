import { config } from 'dotenv';
config();

import '@/ai/flows/power-outage-query.ts';
import '@/ai/flows/complaint-registration.ts';
import '@/ai/flows/complaint-status-check.ts';
import '@/ai/flows/voice-assistant-flow.ts';
import '@/ai/flows/text-to-speech-flow.ts';
