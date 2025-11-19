import { config } from 'dotenv';
config();

import '@/ai/flows/analyze-pap-smear-image.ts';
import '@/ai/flows/highlight-detected-objects.ts';