'use client';

import type { HistoryItem } from '@/lib/types';
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarGroup, SidebarGroupLabel } from '@/components/ui/sidebar';
import Image from 'next/image';
import { format, formatDistanceToNow } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';
import { History, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface AnalysisHistoryProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  activeId?: string;
}

export function AnalysisHistory({ history, onSelect, activeId }: AnalysisHistoryProps) {
  const getClassCounts = (item: HistoryItem) => {
    return item.analysisResults.reduce((acc, result) => {
      acc[result.class] = (acc[result.class] || 0) + result.count;
      return acc;
    }, {} as Record<string, number>);
  };

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="flex items-center gap-2">
        <History className="h-4 w-4" />
        Analysis History
      </SidebarGroupLabel>
      <ScrollArea className="h-full">
        <div className="flex flex-col gap-2 p-2">
          {history.length === 0 ? (
            <div className="p-2 text-sm text-center text-sidebar-foreground/70">No analyses yet.</div>
          ) : (
            history.map((item) => (
              <Collapsible key={item.id} className="rounded-lg border border-sidebar-border bg-sidebar-accent/50 overflow-hidden">
                <CollapsibleTrigger asChild>
                  <button
                    onClick={() => onSelect(item)}
                    className={cn(
                      "flex w-full items-start gap-3 p-3 text-left transition-colors",
                      item.id === activeId ? 'bg-sidebar-primary text-sidebar-primary-foreground' : 'hover:bg-sidebar-accent'
                    )}
                  >
                    <Image
                      src={item.originalImage}
                      alt="Analysis thumbnail"
                      width={80}
                      height={60}
                      className="rounded-md object-cover aspect-[4/3]"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-semibold">
                        {formatDistanceToNow(new Date(item.id), { addSuffix: true })}
                      </p>
                      <p className="text-xs text-sidebar-foreground/70">
                        {format(new Date(item.id), 'MMM d, yyyy, h:mm a')}
                      </p>
                       <p className="text-xs text-sidebar-foreground/70 mt-1">
                        {item.analysisResults.reduce((acc, r) => acc + r.count, 0)} objects found
                      </p>
                    </div>
                  </button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="p-3 pt-0">
                    <div className="mt-2 flex flex-wrap gap-2">
                      {Object.entries(getClassCounts(item)).map(([className, count]) => (
                        <Badge key={className} variant="secondary" className="text-xs bg-sidebar-accent text-sidebar-accent-foreground">
                          {className}: {count}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CollapsibleContent>
              </Collapsible>
            ))
          )}
        </div>
      </ScrollArea>
    </SidebarGroup>
  );
}
