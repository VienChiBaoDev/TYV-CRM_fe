import { Target } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"

export function KpiPlaceholder() {
  return (
    <Card className="mx-auto mt-6 max-w-md">
      <CardContent className="flex flex-col items-center gap-2 py-8 text-center">
        <Target className="h-8 w-8 text-muted-foreground" />
        <p className="font-medium">KPI đang được phát triển</p>
      </CardContent>
    </Card>
  )
}
