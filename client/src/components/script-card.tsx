import type { Script, ScriptCategory } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { useState } from "react";

interface ScriptCardProps {
  script: Script;
  onDelete?: (id: string) => void;
}

const categoryLabels: Record<ScriptCategory, string> = {
  strategy: "Стратегии",
  needs: "Потребности",
  emotions: "Эмоции",
  identity: "Идентичность",
  body: "Телесные практики",
  integration: "Интеграция",
  projections: "Проекции",
  principles: "Принципы",
  other: "Другое",
};

export function ScriptCard({ script, onDelete }: ScriptCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const category = script.category as ScriptCategory;
  
  return (
    <Card className="overflow-hidden" data-testid={`script-card-${script.id}`}>
      <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
        <div className="flex-1 min-w-0">
          <CardTitle className="text-base font-semibold truncate">
            {script.title}
          </CardTitle>
          <Badge variant="secondary" className="mt-2 text-xs">
            {categoryLabels[category] || category}
          </Badge>
        </div>
        {onDelete && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(script.id)}
            className="flex-shrink-0"
            data-testid={`button-delete-script-${script.id}`}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <p className={`text-sm text-muted-foreground ${isExpanded ? "" : "line-clamp-3"}`}>
          {script.content}
        </p>
        {script.content.length > 150 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="mt-2 text-xs"
            data-testid={`button-expand-script-${script.id}`}
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-3 h-3 mr-1" />
                Свернуть
              </>
            ) : (
              <>
                <ChevronDown className="w-3 h-3 mr-1" />
                Развернуть
              </>
            )}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
