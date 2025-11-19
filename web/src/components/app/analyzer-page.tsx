'use client';

import { useState, useCallback, useMemo } from 'react';
import {
  Sidebar,
  SidebarProvider,
  SidebarInset,
  SidebarHeader,
  SidebarContent,
  SidebarTrigger,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { AnalysisHistory } from '@/components/app/analysis-history';
import { AnalysisView } from '@/components/app/analysis-view';
import { ResultsView } from '@/components/app/results-view';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { runAnalysis } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import type { HistoryItem, AnalysisResult } from '@/lib/types';
import { Microscope, ArrowLeft } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

export function AnalyzerPage() {
  const [history, setHistory] = useLocalStorage<HistoryItem[]>('pap-smear-history', []);
  const [activeAnalysis, setActiveAnalysis] = useState<HistoryItem | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleAnalysisComplete = useCallback(
    (originalImage: string, analysisData: { annotatedImage: string; analysisResults: AnalysisResult[] }) => {
      const newHistoryItem: HistoryItem = {
        id: new Date().toISOString(),
        date: new Date().toLocaleString(),
        originalImage,
        ...analysisData,
      };
      const sortedHistory = [...history, newHistoryItem].sort((a,b) => new Date(b.id).getTime() - new Date(a.id).getTime());
      setHistory(sortedHistory);
      setActiveAnalysis(newHistoryItem);
      setIsLoading(false);
    },
    [history, setHistory]
  );

  const handleAnalysisError = useCallback(
    (error: string) => {
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: error,
      });
      setIsLoading(false);
    },
    [toast]
  );

  const handleRunAnalysis = useCallback(
    async (image: string) => {
      setIsLoading(true);
      setActiveAnalysis(null);
      const { data, error } = await runAnalysis(image);
      if (data) {
        handleAnalysisComplete(image, data);
      } else if (error) {
        handleAnalysisError(error);
      }
    },
    [handleAnalysisComplete, handleAnalysisError]
  );

  const handleSelectHistory = useCallback((item: HistoryItem) => {
    setActiveAnalysis(item);
  }, []);

  const handleNewAnalysis = () => {
    setActiveAnalysis(null);
    setIsLoading(false);
  };
  
  const currentView = useMemo(() => {
    if (activeAnalysis) {
      return 'results';
    }
    return 'new';
  }, [activeAnalysis]);

  return (
    <SidebarProvider>
      <div className="bg-sidebar">
        <Sidebar className="flex flex-col">
          <SidebarHeader className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-sidebar-primary p-2 rounded-lg">
                <Microscope className="w-8 h-8 text-sidebar-primary-foreground" />
              </div>
              <h1 className="text-xl font-bold font-headline text-sidebar-foreground">
                Pap Smear Analyzer
              </h1>
            </div>
          </SidebarHeader>
          <SidebarContent className="flex-grow p-0">
            <AnalysisHistory history={history} onSelect={handleSelectHistory} activeId={activeAnalysis?.id} />
          </SidebarContent>
           <SidebarFooter className="p-2">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="w-full">
                  Clear History
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete your analysis history. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => {
                    setHistory([]);
                    setActiveAnalysis(null);
                  }}>
                    Clear History
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </SidebarFooter>
        </Sidebar>
      </div>
      <SidebarInset>
        <header className="flex items-center justify-between p-4 border-b bg-card">
          <SidebarTrigger />
          <h2 className="text-2xl font-bold font-headline">Analysis Dashboard</h2>
           {currentView === 'results' && (
              <Button variant="outline" onClick={handleNewAnalysis}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                New Analysis
              </Button>
            )}
        </header>
        <main className="p-4 md:p-8">
           {currentView === 'new' ? (
            <AnalysisView onAnalyze={handleRunAnalysis} isLoading={isLoading} />
          ) : (
            <ResultsView analysis={activeAnalysis} />
          )}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
