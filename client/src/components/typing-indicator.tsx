import { Brain } from "lucide-react";

export function TypingIndicator() {
  return (
    <div className="flex gap-3 max-w-3xl self-start" data-testid="typing-indicator">
      <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-primary text-primary-foreground">
        <Brain className="w-4 h-4" />
      </div>
      <div className="rounded-2xl px-4 py-3 bg-card text-card-foreground">
        <div className="flex gap-1 items-center h-5">
          <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
          <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
          <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
        </div>
      </div>
    </div>
  );
}
