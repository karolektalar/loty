import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DealCard } from "./DealCard"
import { useAnalysis } from "@/hooks/useAnalysis"

interface AnalysisPanelProps {
  searchId: string
  isCompleted: boolean
}

export function AnalysisPanel({ searchId, isCompleted }: AnalysisPanelProps) {
  const { data, isLoading } = useAnalysis(searchId, isCompleted)
  const analysis = data?.data

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48 rounded-lg" />
        <Skeleton className="h-4 w-full rounded-lg" />
        <Skeleton className="h-4 w-4/5 rounded-lg" />
        <Skeleton className="h-4 w-3/5 rounded-lg" />
      </div>
    )
  }

  if (!analysis) {
    return (
      <div className="text-center py-12 text-muted-foreground text-sm">
        Brak analizy AI dla tego wyszukiwania.
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* AI Summary */}
      <Card className="border-l-4 border-l-primary border-border/50">
        <CardContent className="p-6">
          <h3 className="font-display text-lg font-bold mb-4">Analiza AI</h3>
          <div className="prose prose-sm max-w-none text-[15px] leading-[1.7] [&_h1]:font-display [&_h1]:text-lg [&_h2]:font-display [&_h2]:text-base [&_h3]:font-display [&_h3]:text-sm [&_a]:text-primary [&_a]:underline [&_li]:marker:text-primary [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:rounded [&_code]:font-mono [&_code]:text-sm [&_pre]:bg-muted [&_pre]:rounded-lg [&_pre]:p-4">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {analysis.summary}
            </ReactMarkdown>
          </div>
          <div className="mt-4 pt-3 border-t">
            <Badge variant="secondary" className="border-0 text-xs text-muted-foreground">
              {analysis.modelUsed} · {analysis.inputTokens?.toLocaleString() || "?"} in / {analysis.outputTokens?.toLocaleString() || "?"} out
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Top Deals */}
      {analysis.recommendations && analysis.recommendations.length > 0 && (
        <div>
          <h3 className="font-display text-lg font-bold mb-4">Top oferty</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {analysis.recommendations.map((rec) => (
              <DealCard key={rec.rank} recommendation={rec} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
