import { cn } from "@/lib/utils";
import type { SessionMode } from "@shared/schema";
import { MessageCircle, Eye, FileText, HelpCircle } from "lucide-react";

interface ModeSelectorProps {
  mode: SessionMode;
  onModeChange: (mode: SessionMode) => void;
}

const modes: { value: SessionMode; label: string; icon: typeof MessageCircle; description: string }[] = [
  {
    value: "session",
    label: "Сессия",
    icon: MessageCircle,
    description: "Терапевтическая сессия",
  },
  {
    value: "supervision",
    label: "Супервизия",
    icon: Eye,
    description: "Анализ вашей работы",
  },
  {
    value: "analysis",
    label: "Разбор",
    icon: FileText,
    description: "Разбор случаев",
  },
  {
    value: "consultation",
    label: "Консультация",
    icon: HelpCircle,
    description: "По методикам МПТ",
  },
];

export function ModeSelector({ mode, onModeChange }: ModeSelectorProps) {
  return (
    <div className="flex gap-1 p-1 bg-muted rounded-lg" data-testid="mode-selector">
      {modes.map((m) => {
        const Icon = m.icon;
        const isActive = mode === m.value;
        return (
          <button
            key={m.value}
            onClick={() => onModeChange(m.value)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors",
              isActive
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover-elevate"
            )}
            title={m.description}
            data-testid={`mode-button-${m.value}`}
          >
            <Icon className="w-4 h-4" />
            <span className="hidden sm:inline">{m.label}</span>
          </button>
        );
      })}
    </div>
  );
}
