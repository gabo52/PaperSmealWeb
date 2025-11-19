'use server';

import { analyzePapSmearImage } from '@/ai/flows/analyze-pap-smear-image';
import type { AnalyzePapSmearImageOutput } from '@/ai/flows/analyze-pap-smear-image';

export async function runAnalysis(
  photoDataUri: string
): Promise<{ data: AnalyzePapSmearImageOutput | null; error: string | null }> {
  if (!photoDataUri) {
    return { data: null, error: 'Image data is missing.' };
  }

  try {
    const result = await analyzePapSmearImage({ photoDataUri });
    return { data: result, error: null };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return {
      data: null,
      error: `Analysis failed: ${errorMessage}`,
    };
  }
}
