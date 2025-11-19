import type { AnalyzePapSmearImageOutput } from '@/ai/flows/analyze-pap-smear-image';

export type AnalysisResult = AnalyzePapSmearImageOutput['analysisResults'][0];

export interface HistoryItem {
  id: string;
  date: string;
  originalImage: string;
  annotatedImage: string;
  analysisResults: AnalysisResult[];
}
