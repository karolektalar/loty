import { useAnalysis } from "@/hooks/useAnalysis";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DealCard } from "./DealCard";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { FlightRecommendation } from "@loty/shared";

interface AnalysisPanelProps {
  searchId: string;
  isCompleted: boolean;
}

export function AnalysisPanel({ searchId, isCompleted }: AnalysisPanelProps) {
  const { data, isLoading } = useAnalysis(searchId, isCompleted);
  const analysis = data?.data;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Brak analizy AI dla tego wyszukiwania
      </div>
    );
  }

  const recommendations = (analysis.recommendations ?? []) as FlightRecommendation[];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Analiza AI</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {analysis.summary}
            </ReactMarkdown>
          </div>
          {analysis.inputTokens && (
            <div className="mt-4 text-xs text-muted-foreground">
              Model: {analysis.modelUsed} | Tokeny: {analysis.inputTokens} in / {analysis.outputTokens} out
            </div>
          )}
        </CardContent>
      </Card>

      {recommendations.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3">Top oferty</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.map((rec) => (
              <DealCard key={rec.rank} recommendation={rec} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
