'use client';

import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import type { HistoryItem } from '@/lib/types';
import { BarChart, CheckCircle } from 'lucide-react';

interface ResultsViewProps {
  analysis: HistoryItem | null;
}

export function ResultsView({ analysis }: ResultsViewProps) {
  if (!analysis) {
    return <ResultsSkeleton />;
  }

  const { annotatedImage, analysisResults, originalImage } = analysis;
  const totalObjects = analysisResults.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl font-headline">
            <CheckCircle className="text-primary" />
            Annotated Image
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative aspect-video w-full rounded-lg overflow-hidden border">
            <Image
              src={annotatedImage}
              alt="Annotated Pap smear slide"
              fill
              className="object-contain"
              data-ai-hint="medical analysis"
            />
          </div>
        </CardContent>
      </Card>
      
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl font-headline">
            <BarChart className="text-primary" />
            Analysis Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
           <p className="text-muted-foreground mb-4">
              Found a total of <span className="font-bold text-foreground">{totalObjects}</span> objects of interest.
            </p>
          <ScrollArea className="h-[350px] border rounded-lg">
            <Table>
              <TableHeader className="sticky top-0 bg-secondary">
                <TableRow>
                  <TableHead>Class</TableHead>
                  <TableHead>Count</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Statistics</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {analysisResults.map((result, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{result.class}</TableCell>
                    <TableCell>{result.count}</TableCell>
                    <TableCell className="text-xs">{result.location}</TableCell>
                    <TableCell className="text-xs">{result.statisticalValues}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}

function ResultsSkeleton() {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="shadow-lg">
                <CardHeader>
                    <Skeleton className="h-8 w-48" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="aspect-video w-full" />
                </CardContent>
            </Card>
            <Card className="shadow-lg">
                <CardHeader>
                    <Skeleton className="h-8 w-56" />
                </CardHeader>
                <CardContent className="space-y-4">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-[350px] w-full" />
                </CardContent>
            </Card>
        </div>
    )
}
